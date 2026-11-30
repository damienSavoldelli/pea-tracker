import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { lstat, readFile, realpath, writeFile } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';

async function prepare() {
  // Preparation is intentionally local-only: no Wrangler, network or database call.
  const root = await realpath(new URL('../', import.meta.url));
  const incremental = process.argv[2] === '--incremental';
  const base = join(root, incremental ? '.wrangler/catalogue-additions' : '.wrangler/catalogue-live');
  const directory = incremental ? resolve(process.argv[3] ?? '') : base;
  const input = incremental ? join(directory, 'catalogue.private.json') : resolve(process.argv[2] ?? '');
  if (process.argv.length !== (incremental ? 4 : 3) || dirname(input) !== directory ||
      (incremental && (dirname(directory) !== base || !/^[A-Za-z0-9_-]{1,128}$/.test(directory.split('/').at(-1)))) ||
      await realpath(directory) !== directory) {
    throw new Error('Use the existing bootstrap input, or --incremental with a private operation directory');
  }
  for (const path of [...new Set([base, directory, input])]) {
    const stat = await lstat(path);
    if (stat.isSymbolicLink() || stat.mode & 0o077 || stat.uid !== process.getuid()) throw new Error('Owner-private preparation input required');
  }
  for (const name of ['instrument.sql', 'mapping.private.json', 'grants.private.json', 'instrument-batch.private.json']) {
    try { await lstat(join(directory, name)); }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    throw new Error('Preparation outputs already exist; use a new private operation directory');
  }
  const raw = await readFile(input, 'utf8');
  if (Buffer.byteLength(raw) > 32768) throw new Error('Preparation input too large');
  const value = JSON.parse(raw);
  if (!incremental || value.mapping !== undefined) {
    const python = spawnSync(join(root, 'collector/.venv/bin/python'), ['-c',
      'import json,sys; from pea_collector.model import parse_mappings; parse_mappings([json.load(sys.stdin)["mapping"]])'],
    { cwd: root, input: raw, encoding: 'utf8', timeout: 10000, stdio: ['pipe', 'pipe', 'pipe'] });
    if (python.status !== 0) throw new Error('Existing Python mapping validation failed');
  }
  const result = await build({ absWorkingDir: root, entryPoints: ['scripts/catalogue-preparation.ts'], bundle: true,
    write: false, platform: 'node', format: 'cjs', packages: 'external', logLevel: 'silent' });
  const module = { exports: {} };
  new Function('require', 'module', 'exports', result.outputFiles[0].text)(createRequire(import.meta.url), module, module.exports);
  const prepared = await module.exports[incremental ? 'prepareCatalogueAddition' : 'prepareCatalogue'](value);
  for (const [name, content] of [
    ['instrument.sql', prepared.sql + '\n'],
    ...(prepared.mapping.length ? [
      ['mapping.private.json', JSON.stringify(prepared.mapping, null, 2) + '\n'],
      ['grants.private.json', JSON.stringify(prepared.grants, null, 2) + '\n'],
    ] : []),
    ...(incremental ? [] : [['instrument-batch.private.json', JSON.stringify(prepared.statements, null, 2) + '\n']]),
  ]) await writeFile(join(directory, name), content, { mode: 0o600, flag: 'wx' });
  console.log(incremental ? 'catalogue_addition_prepared_offline_no_database_access' : 'catalogue_prepared_offline_no_database_access');
}

try { await prepare(); }
catch { console.error('catalogue_preparation_failed'); process.exitCode = 1; }
