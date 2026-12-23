import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import type { Client } from '@libsql/client';
import { recoveryFixture } from './helpers/b24-fixture';
import { inventory, d1Reader, libsqlReader, differences, type Snapshot } from './helpers/b24-recovery.mjs';
import { exportTypedSql, qualifyTypedSql } from './helpers/b24-typed-transfer.mjs';
import { importPrivateSql } from './helpers/b24-transfer.mjs';
import { mkdtemp, tmpdir, join, readFile, writeFile, readdir, stat, rm } from './helpers/b24-artifacts.mjs';

describe('B2.4 faithful typed D1 SQL extraction and isolated import', () => {
  let f: Awaited<ReturnType<typeof recoveryFixture>>;
  let directory: string;
  let expected: Snapshot;
  let artifact: string;
  let original: Uint8Array;
  let client: Client;
  const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
  const encode = (text: string) => new TextEncoder().encode(text);
  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'pea-b24-typed-'));
    f = await recoveryFixture();
    // Quiescent existing fixture; add transport-specific canaries, not real data.
    await f.db.batch([
      f.db.prepare('CREATE TABLE "b24_odd" ("key" INTEGER PRIMARY KEY AUTOINCREMENT, "odd""column")'),
      f.db.prepare('INSERT INTO b24_odd VALUES (1,9007199254740993),(2,-9007199254740993),(3,CAST(X\'00C3A927\' AS TEXT)),(4,X\'00FF\')'),
      f.db.prepare('INSERT INTO b24_odd VALUES (50,NULL)'),
      f.db.prepare('DELETE FROM b24_odd WHERE key=50'),
    ]);
    expected = await inventory(d1Reader(f.db));
    artifact = join(directory, 'typed.sql');
    await exportTypedSql(d1Reader(f.db), expected, artifact);
    original = await readFile(artifact);
    client = await importPrivateSql(decode(original), join(directory, 'independent.db'));
  }, 60000);
  afterAll(async () => {
    client?.close(); await f?.dispose();
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it('round-trips the persisted artifact and complete catalogue with exact typed values', async () => {
    expect(differences(expected, await inventory(libsqlReader(client)))).toEqual([]);
    expect(differences(expected, await inventory(d1Reader(f.db)))).toEqual([]);
    expect((await stat(artifact)).mode & 0o777).toBe(0o600);
    expect((await stat(directory)).mode & 0o777).toBe(0o700);
    expect(decode(original)).toContain('9223372036854775807');
    expect(decode(original)).toContain('-9223372036854775808');
    expect((await client.execute('SELECT typeof(value) type,CAST(value AS TEXT) value FROM b24_storage WHERE id IN (4,5) ORDER BY id')).rows)
      .toMatchObject([{ type: 'integer', value: '9223372036854775807' }, { type: 'integer', value: '-9223372036854775808' }]);
    expect((await client.execute('SELECT CAST("odd""column" AS TEXT) value FROM b24_odd WHERE key IN (1,2) ORDER BY key')).rows)
      .toMatchObject([{ value: '9007199254740993' }, { value: '-9007199254740993' }]);
    expect((await client.execute('SELECT typeof("odd""column") type,hex("odd""column") bytes FROM b24_odd WHERE key IN (3,4) ORDER BY key')).rows)
      .toMatchObject([{ type: 'text', bytes: '00C3A927' }, { type: 'blob', bytes: '00FF' }]);
    expect((await client.execute("SELECT CAST(seq AS TEXT) seq FROM sqlite_sequence WHERE name='b24_odd'")).rows[0]?.seq).toBe('50');
  });

  it('qualifies persisted SQL against independent source evidence without publishing', async () => {
    const before = (await readdir(directory)).sort();
    expect(await qualifyTypedSql(artifact, expected, join(directory, 'never-published.db')))
      .toEqual({ compared: true, integrity: { integrity: 'ok', foreignKeys: [] }, published: false });
    expect((await readdir(directory)).sort()).toEqual(before);
    expect(await readFile(artifact)).toEqual(original);
    await expect(client.execute('DELETE FROM transaction_events')).rejects.toThrow('immutable_transaction');
    expect((await client.execute('PRAGMA foreign_keys')).rows[0]?.foreign_keys).toBe(1);
  });

  it('rejects a changed integer even when its storage type and structural integrity survive', async () => {
    const changed = join(directory, 'changed.sql');
    await writeFile(changed, encode(decode(original).replace('9007199254740993', '9007199254740992')), { flag: 'wx', mode: 0o600 });
    const before = (await readdir(directory)).sort();
    await expect(qualifyTypedSql(changed, expected, join(directory, 'changed-target.db'))).rejects.toThrow('Typed SQL transfer differs from source');
    expect((await readdir(directory)).sort()).toEqual(before);
  });

  it('rejects incomplete SQL and removes the private partial import', async () => {
    const partial = join(directory, 'partial.sql');
    await writeFile(partial, encode(decode(original) + "INSERT INTO b24_empty VALUES ('unterminated"), { flag: 'wx', mode: 0o600 });
    const before = (await readdir(directory)).sort();
    await expect(qualifyTypedSql(partial, expected, join(directory, 'partial-target.db'))).rejects.toThrow();
    expect((await readdir(directory)).sort()).toEqual(before);
  });

  it('refuses occupied artifact and destination without changing existing bytes', async () => {
    await expect(exportTypedSql(d1Reader(f.db), expected, artifact)).rejects.toThrow();
    const occupied = join(directory, 'occupied.db');
    await writeFile(occupied, encode('preexisting'), { flag: 'wx', mode: 0o600 });
    await expect(qualifyTypedSql(artifact, expected, occupied)).rejects.toThrow('Occupied destination');
    expect(decode(await readFile(occupied))).toBe('preexisting');
    expect(await readFile(artifact)).toEqual(original);
  });

  it('refuses source drift before creating an artifact and never coerces unsupported REAL', async () => {
    await f.db.prepare("INSERT INTO b24_empty VALUES ('changed')").run();
    const absent = join(directory, 'must-not-exist.sql');
    await expect(exportTypedSql(d1Reader(f.db), expected, absent)).rejects.toThrow('Source changed before typed export');
    await f.db.prepare('DELETE FROM b24_empty').run();
    await f.db.prepare('INSERT INTO b24_storage VALUES (100,1.5,\'0\',\'{}\')').run();
    try { await expect(exportTypedSql(d1Reader(f.db), expected, absent)).rejects.toThrow('Unsupported SQLite storage type: real'); }
    finally { await f.db.prepare('DELETE FROM b24_storage WHERE id=100').run(); }
    expect(await readdir(directory)).not.toContain('must-not-exist.sql');
    expect(differences(expected, await inventory(d1Reader(f.db)))).toEqual([]);
  });
});
