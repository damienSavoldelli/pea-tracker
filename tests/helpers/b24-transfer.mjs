// Test-only, synthetic D1 SQL transfer. No remote database or credentials.
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { cp, mkdir, writeFile, readFile, chmod } from 'node:fs/promises';
import { join } from 'node:path';
import { assertLocalD1Config, projectRoot } from './d1-local.mjs';
import { createClient } from '@libsql/client';
import { pathToFileURL } from 'node:url';
import { mkdtemp, rm, lstat } from 'node:fs/promises';
import { dirname } from 'node:path';
import { differences, inventory, libsqlReader, integrity } from './b24-recovery.mjs';

const execute = promisify(execFile);

export async function exportLocalSql(local, directory) {
  const config = await assertLocalD1Config();
  // Stop synthetic writers/clients before copying the complete SQLite + WAL state.
  await local.dispose();
  const state = join(directory, '.wrangler/state');
  await mkdir(state, { recursive: true, mode: 0o700 });
  await cp(join(local.directory, 'v3'), join(state, 'v3'), { recursive: true, errorOnExist: true, force: false });
  const configPath = join(directory, 'wrangler.json');
  await writeFile(configPath, JSON.stringify({ ...config, main: join(projectRoot, 'src/index.ts'), d1_databases: [{ ...config.d1_databases[0], migrations_dir: join(projectRoot, 'migrations') }] }), { flag: 'wx', mode: 0o600 });
  const path = join(directory, 'original.sql');
  const result = await execute(process.execPath, [join(projectRoot, 'node_modules/wrangler/bin/wrangler.js'), 'd1', 'export', 'pea-tracker-instruments-local', '--local', '--config', configPath, '--env=', '--output', path],
    { cwd: directory, env: { ...process.env, CI: 'true', WRANGLER_SEND_METRICS: 'false' }, timeout: 30000, maxBuffer: 1024 * 1024 });
  await chmod(path, 0o600);
  return { path, sql: await readFile(path, 'utf8'), stdout: result.stdout };
}

// Import original SQL verbatim using the installed libSQL SQLite parser. Foreign
// key resolution is suspended only in this private, empty database: the export
// inserts transaction_events before creating its referenced transaction_journals.
// FK enforcement and integrity are checked after commit; this qualification never publishes.
export async function importPrivateSql(sql, path) {
  await writeFile(path, '', { flag: 'wx', mode: 0o600 });
  const client = createClient({ url: pathToFileURL(path).href, intMode: 'number' });
  try {
    await client.execute('PRAGMA foreign_keys=OFF');
    const tx = await client.transaction('write');
    try { await tx.executeMultiple(sql); await tx.commit(); }
    catch (error) { await tx.rollback(); throw error; }
    finally { tx.close(); }
    await client.execute('PRAGMA foreign_keys=ON');
    if ((await client.execute('PRAGMA foreign_keys')).rows[0]?.foreign_keys !== 1) throw new Error('FK enforcement unavailable');
    await integrity(client);
    return client;
  } catch (error) { client.close(); throw error; }
}

// Qualification only: never publishes a target, even if a future export passes.
export async function qualifySqlTransfer(sql, expected, destination) {
  try { await lstat(destination); throw new Error('Occupied destination'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const staging = await mkdtemp(join(dirname(destination), '.b24-transfer-'));
  let client;
  try {
    const path = join(staging, 'target.db');
    client = await importPrivateSql(sql, path);
    const actual = await inventory(libsqlReader(client));
    if (differences(expected, actual).length) throw new Error('SQL transfer differs from source');

  } finally { client?.close(); await rm(staging, { recursive: true, force: true }); }
}
