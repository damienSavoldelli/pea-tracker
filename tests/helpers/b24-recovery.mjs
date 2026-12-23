// Test-only logical recovery qualification. No URLs, credentials or remote path.
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { link, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';

const header = Buffer.from('PEA-B24-AES256GCM-v1\n');
const identifier = value => `"${value.replaceAll('"', '""')}"`;
const literal = value => `'${value.replaceAll("'", "''")}'`;
const catalogue = 'SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name';
const plainRows = result => result.rows.map(row => Object.fromEntries(result.columns.map(name => [name, row[name]])));

export const libsqlReader = client => ({
  read: async sql => plainRows(await client.execute(sql)),
  batch: async statements => (await client.batch(statements, 'read')).map(plainRows),
});
export const d1Reader = db => ({
  read: async sql => (await db.prepare(sql).all()).results,
  batch: async statements => (await db.batch(statements.map(sql => db.prepare(sql)))).map(result => {
    if (!result.success) throw new Error('Incomplete D1 read');
    return result.results;
  }),
});

/** Metadata discovery is checked against the catalogue inside the same read batch.
 * All inventory/row queries then share that transaction. Synthetic writers are stopped.
 * REAL is deliberately unsupported: fail closed instead of silently rounding.
 */
export async function inventory(reader) {
  const discovered = await reader.read(catalogue);
  const tables = [];
  for (const object of discovered.filter(object => object.type === 'table')) {
    const columns = await reader.read(`PRAGMA table_xinfo(${literal(object.name)})`);
    if (!columns.length || columns.some(column => column.hidden !== 0)) throw new Error('Unsupported hidden/generated columns');
    tables.push({ name: object.name, columns, indexes: await reader.read(`PRAGMA index_list(${literal(object.name)})`) });
  }
  const statements = [catalogue];
  for (const table of tables) {
    statements.push(`PRAGMA table_xinfo(${literal(table.name)})`, `PRAGMA foreign_key_list(${literal(table.name)})`,
      `PRAGMA index_list(${literal(table.name)})`);
    for (const index of table.indexes) statements.push(`PRAGMA index_xinfo(${literal(index.name)})`);
    const expressions = table.columns.flatMap((column, i) => {
      const col = identifier(column.name);
      return [`typeof(${col}) AS t${i}`, `CASE typeof(${col}) WHEN 'null' THEN NULL WHEN 'integer' THEN CAST(${col} AS TEXT)
        WHEN 'text' THEN hex(CAST(${col} AS BLOB)) WHEN 'blob' THEN hex(${col}) ELSE 'UNSUPPORTED' END AS v${i}`];
    });
    statements.push(`SELECT ${expressions.join(',')} FROM ${identifier(table.name)}`);
  }
  const results = await reader.batch(statements);
  if (results.length !== statements.length || JSON.stringify(results[0]) !== JSON.stringify(discovered)) throw new Error('Incomplete or changed catalogue');
  let offset = 1;
  const captured = tables.map(table => {
    const columns = results[offset++];
    const foreignKeys = results[offset++];
    const indexes = results[offset++];
    if (JSON.stringify(columns) !== JSON.stringify(table.columns) || JSON.stringify(indexes) !== JSON.stringify(table.indexes)) throw new Error('Changed table metadata');
    const indexDetails = indexes.map(index => ({ name: index.name, columns: results[offset++] }));
    const rows = results[offset++].map(row => columns.map((_, i) => {
      const type = row[`t${i}`]; const value = row[`v${i}`];
      if (!['null', 'integer', 'text', 'blob'].includes(type)) throw new Error(`Unsupported SQLite storage type: ${type}`);
      if (type !== 'null' && typeof value !== 'string') throw new Error('Driver coercion');
      return [type, value];
    })).sort((a, b) => JSON.stringify(a) < JSON.stringify(b) ? -1 : JSON.stringify(a) > JSON.stringify(b) ? 1 : 0);
    return { name: table.name, columns, foreignKeys, indexes, indexDetails, rows };
  });
  return { format: 1, catalogue: results[0], tables: captured };
}

/** Complete comparison, including multiplicity and empty/unknown tables.
 * Paths identify differences; values remain private in the caller's snapshot.
 */
export function differences(expected, actual, path = '$') {
  if (Object.is(expected, actual)) return [];
  if (expected === null || actual === null || typeof expected !== 'object' || typeof actual !== 'object') return [path];
  if (Array.isArray(expected) !== Array.isArray(actual)) return [path];
  if (Array.isArray(expected) && expected.length !== actual.length) return [`${path}.length`];
  const keys = new Set([...Object.keys(expected), ...Object.keys(actual)]);
  return [...keys].flatMap(key => !Object.hasOwn(expected, key) || !Object.hasOwn(actual, key)
    ? [`${path}.${key}`] : differences(expected[key], actual[key], `${path}.${key}`));
}

export async function saveAuthenticated(path, bytes, key) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, nonce);
  cipher.setAAD(header);
  const encrypted = Buffer.concat([cipher.update(bytes), cipher.final()]);
  await writeFile(path, Buffer.concat([header, nonce, cipher.getAuthTag(), encrypted]), { flag: 'wx', mode: 0o600 });
}

/** Authentication completes in memory before returning anything; never writes plaintext. */
export async function recoverAuthenticated(path, key) {
  const bytes = await readFile(path);
  if (bytes.length < header.length + 28 || !bytes.subarray(0, header.length).equals(header)) throw new Error('Invalid backup envelope');
  const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(header.length, header.length + 12));
  decipher.setAAD(header);
  decipher.setAuthTag(bytes.subarray(header.length + 12, header.length + 28));
  return Buffer.concat([decipher.update(bytes.subarray(header.length + 28)), decipher.final()]);
}

function cellSql([type, value]) {
  if (type === 'null' && value === null) return 'NULL';
  if (type === 'integer' && /^-?(?:0|[1-9][0-9]*)$/.test(value) && BigInt(value) >= -(2n ** 63n) && BigInt(value) < 2n ** 63n) return value;
  if (['text', 'blob'].includes(type) && /^(?:[0-9A-F]{2})*$/.test(value)) return type === 'blob' ? `X'${value}'` : `CAST(X'${value}' AS TEXT)`;
  throw new Error('Invalid typed cell');
}

export async function integrity(client) {
  const check = plainRows(await client.execute('PRAGMA integrity_check'));
  const foreignKeys = plainRows(await client.execute('PRAGMA foreign_key_check'));
  if (check.length !== 1 || check[0].integrity_check !== 'ok' || foreignKeys.length) throw new Error('Integrity/FK failure');
  return { integrity: 'ok', foreignKeys };
}

/** Restore FINAL schema, not historical migrations. Triggers/indexes are created
 * after all rows, in the same private transaction; no event advancement/reapproval.
 * The expected source inventory is mandatory: a valid but partial export fails.
 * Publish only the validated, closed SQLite file via exclusive hard link.
 */
export async function restoreSnapshot(snapshot, expected, destination, options = {}) {
  if (differences(expected, snapshot).length) throw new Error('Incomplete or changed export');
  if (snapshot.format !== 1) throw new Error('Unsupported snapshot');
  const staging = await mkdtemp(join(dirname(destination), '.b24-restore-'));
  const path = join(staging, 'restored.db');
  let client;
  try {
    await writeFile(path, '', { flag: 'wx', mode: 0o600 });
    client = createClient({ url: pathToFileURL(path).href, intMode: 'number' });
    await client.execute('PRAGMA foreign_keys=OFF');
    const tx = await client.transaction('write');
    try {
      for (const object of snapshot.catalogue.filter(object => object.type === 'table' && object.name !== 'sqlite_sequence')) {
        if (object.name.startsWith('sqlite_') || !object.sql) throw new Error('Unsupported system table');
        await tx.execute(object.sql);
      }
      let written = 0;
      for (const table of snapshot.tables) {
        // AUTOINCREMENT table creation made sqlite_sequence; remove generated state first.
        if (table.name === 'sqlite_sequence') await tx.execute('DELETE FROM sqlite_sequence');
        for (const row of table.rows) {
          if (options.failAfterRows === written++) throw new Error('Synthetic partial import');
          if (row.length !== table.columns.length) throw new Error('Incomplete row');
          await tx.execute(`INSERT INTO ${identifier(table.name)} (${table.columns.map(column => identifier(column.name)).join(',')}) VALUES (${row.map(cellSql).join(',')})`);
        }
      }
      // index_list sequence records creation order in this fixture; retain it too.
      for (const table of snapshot.tables) for (const index of [...table.indexes].reverse()) {
        const object = snapshot.catalogue.find(object => object.type === 'index' && object.name === index.name);
        if (object?.sql) await tx.execute(object.sql);
      }
      for (const object of snapshot.catalogue.filter(object => ['view', 'trigger'].includes(object.type))) await tx.execute(object.sql);
      await integrity(tx);
      await tx.commit();
    } catch (error) { await tx.rollback(); throw error; } finally { tx.close(); }
    await client.execute('PRAGMA foreign_keys=ON');
    if (plainRows(await client.execute('PRAGMA foreign_keys'))[0]?.foreign_keys !== 1) throw new Error('FK enforcement unavailable');
    await integrity(client);
    if (differences(expected, await inventory(libsqlReader(client))).length) throw new Error('Restoration differs from source');
    await client.execute('PRAGMA wal_checkpoint(TRUNCATE)');
    client.close(); client = undefined;
    await link(path, destination); // EEXIST never overwrites source or any pre-existing target.
  } finally {
    client?.close();
    await rm(staging, { recursive: true, force: true });
  }
}
