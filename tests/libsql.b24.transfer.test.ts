import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { type Client } from '@libsql/client';
import { recoveryFixture } from './helpers/b24-fixture';
import { exportLocalSql, importPrivateSql, qualifySqlTransfer } from './helpers/b24-transfer.mjs';
import { openLocalD1 } from './helpers/d1-local.mjs';
import { inventory, d1Reader, libsqlReader, differences, integrity, type Snapshot } from './helpers/b24-recovery.mjs';
import { mkdtemp, tmpdir, join, rm, readFile, readdir, stat, writeFile } from './helpers/b24-artifacts.mjs';

describe('B2.4 actual local Wrangler SQL export: precision gate (no Cloud import)', () => {
 let directory: string;
 let f: Awaited<ReturnType<typeof recoveryFixture>>;
 let dump: Awaited<ReturnType<typeof exportLocalSql>>;
 let expected: Snapshot;
 let target: Client;
 let source: Awaited<ReturnType<typeof openLocalD1>>;
 beforeAll(async () => {
  directory = await mkdtemp(join(tmpdir(), 'pea-b24-transfer-'));
  f = await recoveryFixture();
  expected = await inventory(d1Reader(f.db));
  dump = await exportLocalSql(f.local!, directory);
  source = await openLocalD1({ directory: f.local!.directory, migrate: false });
  target = await importPrivateSql(dump.sql, join(directory, 'diagnostic.db'));
 }, 60000);
 afterAll(async () => {
  target?.close(); await source?.dispose(); await f?.dispose();
  if (directory) await rm(directory, { recursive: true, force: true });
 });
 it('preserves the original export and unchanged logical source in isolated local state', async () => {
  expect(dump.stdout).toContain('Exporting local database');
  expect((await stat(directory)).mode & 0o777).toBe(0o700);
  expect((await stat(dump.path)).mode & 0o777).toBe(0o600);
  expect(new TextDecoder().decode(await readFile(dump.path))).toBe(dump.sql);
  expect(differences(expected, await inventory(d1Reader(source.db)))).toEqual([]);
 });
 it('proves local exporter rounds both int64 boundaries into REAL and fails the exact-type gate', async () => {
  expect(dump.sql).toContain("VALUES(4,9223372036854776000,'0','[]')");
  expect(dump.sql).toContain("VALUES(5,-9223372036854776000,'0','{}')");
  expect(dump.sql).not.toContain('9223372036854775807');
  expect(dump.sql).not.toContain('-9223372036854775808');
  const sourceValues = await source.db.prepare('SELECT CAST(value AS TEXT) value,typeof(value) type FROM b24_storage WHERE id IN (4,5) ORDER BY id').all();
  expect(sourceValues.results).toEqual([{value:'9223372036854775807',type:'integer'}, {value:'-9223372036854775808',type:'integer'}]);
  expect((await target.execute('SELECT typeof(value) type FROM b24_storage WHERE id IN (4,5) ORDER BY id')).rows.map(row => row.type)).toEqual(['real','real']);
  expect((await target.execute("SELECT CAST(value AS TEXT) value FROM b24_storage WHERE id IN (4,5) ORDER BY id")).rows.map(row => row.value)).toEqual(['9.22337203685478e+18','-9.22337203685478e+18']);
  await expect(inventory(libsqlReader(target))).rejects.toThrow('Unsupported SQLite storage type: real');
 });
 it('reenables FK and passes structural integrity despite the lossy values', async () => {
  expect(await integrity(target)).toEqual({integrity:'ok',foreignKeys:[]});
  expect((await target.execute('PRAGMA foreign_keys')).rows[0]!.foreign_keys).toBe(1);
  expect((await target.execute('SELECT value,decimal_text,json_text FROM b24_storage WHERE id=1')).rows[0]).toMatchObject({value:null,decimal_text:'3.1200',json_text:'{ "a": 1, "b": null }'});
  expect((await target.execute('SELECT hex(value) bytes,typeof(value) type FROM b24_storage WHERE id=6')).rows[0]).toMatchObject({bytes:'00FF107F',type:'blob'});
  await expect(target.execute('DELETE FROM transaction_events')).rejects.toThrow('immutable_transaction');
 });
 it('refuses the lossy original after private import without publishing or changing original/source', async () => {
  const before = (await readdir(directory)).sort();
  await expect(qualifySqlTransfer(dump.sql,expected,join(directory,'never-published.db'))).rejects.toThrow('Unsupported SQLite storage type: real');
  expect((await readdir(directory)).sort()).toEqual(before);
  expect(new TextDecoder().decode(await readFile(dump.path))).toBe(dump.sql);
  expect(differences(expected,await inventory(d1Reader(source.db)))).toEqual([]);
 });
 it('refuses an occupied destination without modifying it', async () => {
  const path = join(directory,'occupied.db');
  const bytes = new TextEncoder().encode('synthetic-existing-destination');
  await writeFile(path,bytes,{flag:'wx',mode:0o600});
  await expect(qualifySqlTransfer(dump.sql,expected,path)).rejects.toThrow('Occupied destination');
  expect(new Uint8Array(await readFile(path))).toEqual(bytes);
 });
});
