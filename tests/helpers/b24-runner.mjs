// Test-only local synthetic runner. No operational CLI or remote transport.
import { createHash } from 'node:crypto';
import { spawn } from 'node:child_process';
import { link, lstat, mkdtemp, readFile, rm } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';
import { differences, integrity, inventory, libsqlReader, recoverAuthenticated, restoreSnapshot } from './b24-recovery.mjs';

const table = 'b24_runner_history';
const historySql = `CREATE TABLE ${table}(run_id TEXT PRIMARY KEY, source_id TEXT NOT NULL, snapshot_id TEXT NOT NULL, artifact_id TEXT NOT NULL, status TEXT NOT NULL CHECK(status='complete'))`;
export const digest = bytes => createHash('sha256').update(bytes).digest('hex');
export const snapshotId = snapshot => digest(JSON.stringify(snapshot));
const open = path => createClient({ url: pathToFileURL(path).href, intMode: 'number' });
const exists = async path => {
  try { return await lstat(path); } catch (error) { if (error.code === 'ENOENT') return undefined; throw error; }
};

async function validate(path, expected, identity) {
  const client = open(path);
  try {
    await integrity(client);
    const schema = await client.execute(`SELECT sql FROM sqlite_schema WHERE name='${table}' AND type='table'`);
    if (schema.rows.length !== 1 || schema.rows[0].sql !== historySql) throw new Error('Incompatible execution history');
    const rows = (await client.execute(`SELECT * FROM ${table}`)).rows;
    if (rows.length !== 1 || rows[0].run_id !== identity.runId || rows[0].source_id !== identity.sourceId ||
      rows[0].snapshot_id !== identity.snapshotId || rows[0].artifact_id !== identity.artifactId || rows[0].status !== 'complete') {
      throw new Error('Incompatible execution identity/history');
    }
    const actual = await inventory(libsqlReader(client));
    actual.catalogue = actual.catalogue.filter(object => !(object.name === table && object.type === 'table') &&
      !(object.name === `sqlite_autoindex_${table}_1` && object.type === 'index' && object.tbl_name === table && object.sql === null));
    actual.tables = actual.tables.filter(object => object.name !== table);
    if (differences(expected, actual).length) throw new Error('Published snapshot differs');
  } finally { client.close(); }
}

// Test harness only: terminate the actual child at a validated publication boundary.
export async function terminateChild(input, point) {
  return await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [new URL('./b24-runner-child.mjs', import.meta.url).pathname], { stdio: ['pipe', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', bytes => { stderr += bytes; });
    child.on('error', reject);
    child.on('exit', (code, signal) => signal === 'SIGKILL' ? resolve({ code, signal }) : reject(new Error(`Synthetic child failed: ${code}: ${stderr}`)));
    child.stdin.end(JSON.stringify({ ...input, key: [...input.key], point }));
  });
}

/** Fixed names inside an explicitly supplied private local directory. The caller
 * pins the authenticated artifact bytes, original snapshot and source identity.
 * One exclusive hard link publishes both data and successful execution evidence.
 * Stale private staging from process termination is preserved, never trusted.
 * This protocol does not establish fsync/power-loss or hostile concurrent-FS safety.
 */
export async function runSnapshot({ directory, identity, expected, key, failAfterRows, interrupt }) {
  if (!isAbsolute(directory) || !(await lstat(directory)).isDirectory() || (await lstat(directory)).isSymbolicLink()) throw new Error('Unexpected local directory');
  if (!identity.runId || !identity.sourceId || !/^[a-f0-9]{64}$/.test(identity.artifactId) || identity.snapshotId !== snapshotId(expected)) throw new Error('Invalid pinned identity');
  if (expected.catalogue.some(object => object.name === table || object.tbl_name === table)) throw new Error('Reserved execution history');
  const artifact = join(directory, 'snapshot.aes');
  if (!(await lstat(artifact)).isFile() || (await lstat(artifact)).isSymbolicLink()) throw new Error('Unexpected source artifact');
  if (digest(await readFile(artifact)) !== identity.artifactId) throw new Error('Artifact identity differs');
  const envelope = JSON.parse((await recoverAuthenticated(artifact, key)).toString('utf8'));
  if (envelope.sourceId !== identity.sourceId || differences(expected, envelope.snapshot).length) throw new Error('Source/snapshot identity differs');
  const destination = join(directory, 'result.db');
  const prior = await exists(destination);
  if (prior) {
    if (!prior.isFile() || prior.isSymbolicLink()) throw new Error('Unexpected destination');
    await validate(destination, expected, identity);
    return { path: destination, replayed: true };
  }
  const staging = await mkdtemp(join(directory, '.b24-runner-'));
  const privatePath = join(staging, 'result.db');
  try {
    await restoreSnapshot(envelope.snapshot, expected, privatePath, failAfterRows === undefined ? {} : { failAfterRows });
    const client = open(privatePath);
    try {
      await client.batch([historySql, { sql: `INSERT INTO ${table} VALUES (?,?,?,?,'complete')`, args: [identity.runId, identity.sourceId, identity.snapshotId, identity.artifactId] }], 'write');
      await client.execute('PRAGMA wal_checkpoint(TRUNCATE)');
    } finally { client.close(); }
    await validate(privatePath, expected, identity);
    await interrupt?.('before-publication');
    try { await link(privatePath, destination); }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      const occupied = await lstat(destination);
      if (!occupied.isFile() || occupied.isSymbolicLink()) throw new Error('Unexpected destination');
      await validate(destination, expected, identity);
      return { path: destination, replayed: true };
    }
    await interrupt?.('after-publication');
    return { path: destination, replayed: false };
  } finally { await rm(staging, { recursive: true, force: true }); }
}
