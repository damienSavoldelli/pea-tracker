// Local qualification path: generate SQL from the exact typed D1 inventory.
// Not Wrangler's numeric export, not a SQL parser, and never a production entrypoint.
import { writeFile, readFile, lstat, mkdtemp, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { inventory, differences, libsqlReader, integrity } from './b24-recovery.mjs';
import { importPrivateSql } from './b24-transfer.mjs';

const identifier = value => `"${value.replaceAll('"', '""')}"`;

// Same typed-cell contract as recovery, without changing its qualified implementation.
function cellSql(cell) {
  if (!Array.isArray(cell) || cell.length !== 2) throw new Error('Invalid typed cell');
  const [type, value] = cell;
  if (type === 'null' && value === null) return 'NULL';
  if (type === 'integer' && typeof value === 'string' && /^-?(?:0|[1-9][0-9]*)$/.test(value) &&
      BigInt(value) >= -(2n ** 63n) && BigInt(value) < 2n ** 63n) return value;
  if (['text', 'blob'].includes(type) && typeof value === 'string' && /^(?:[0-9A-F]{2})*$/.test(value)) {
    return type === 'blob' ? `X'${value}'` : `CAST(X'${value}' AS TEXT)`;
  }
  throw new Error('Invalid typed cell');
}

export async function exportTypedSql(reader, expected, path) {
  // expected is a separately captured source inventory, not reconstructed from this file.
  const captured = await inventory(reader);
  if (differences(expected, captured).length) throw new Error('Source changed before typed export');
  const statements = ['-- PEA-B24 typed SQL v1; import only in private empty staging'];
  for (const object of captured.catalogue.filter(object => object.type === 'table' && object.name !== 'sqlite_sequence')) {
    if (object.name.startsWith('sqlite_') || !object.sql) throw new Error('Unsupported system table');
    statements.push(object.sql);
  }
  for (const table of captured.tables) {
    if (table.name === 'sqlite_sequence') statements.push('DELETE FROM sqlite_sequence');
    for (const row of table.rows) {
      if (row.length !== table.columns.length) throw new Error('Incomplete row');
      statements.push(`INSERT INTO ${identifier(table.name)} (${table.columns.map(c => identifier(c.name)).join(',')}) VALUES (${row.map(cellSql).join(',')})`);
    }
  }
  // Match source index creation order; install triggers only after historical rows.
  for (const table of captured.tables) for (const index of [...table.indexes].reverse()) {
    const object = captured.catalogue.find(object => object.type === 'index' && object.name === index.name);
    if (object?.sql) statements.push(object.sql);
  }
  for (const object of captured.catalogue.filter(object => ['view', 'trigger'].includes(object.type))) statements.push(object.sql);
  await writeFile(path, statements.join(';\n') + ';\n', { flag: 'wx', mode: 0o600 });
  return { path };
}

// Read the actual persisted artifact, import using the installed SQLite parser,
// compare to independent source evidence, then discard private staging on all paths.
// Success qualifies this local transfer; it never publishes an operational target.
export async function qualifyTypedSql(path, expected, destination) {
  try { await lstat(destination); throw new Error('Occupied destination'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const sql = await readFile(path, 'utf8');
  const staging = await mkdtemp(join(dirname(destination), '.b24-typed-transfer-'));
  let client;
  try {
    client = await importPrivateSql(sql, join(staging, 'target.db'));
    if (differences(expected, await inventory(libsqlReader(client))).length) throw new Error('Typed SQL transfer differs from source');
    return { compared: true, integrity: await integrity(client), published: false };
  } finally { client?.close(); await rm(staging, { recursive: true, force: true }); }
}
