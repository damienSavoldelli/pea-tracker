import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { createClient, type Client } from '@libsql/client';
import { recoveryFixture } from './helpers/b24-fixture';
import { inventory, d1Reader, libsqlReader, differences, integrity } from './helpers/b24-recovery.mjs';
import { exportTypedSql } from './helpers/b24-typed-transfer.mjs';
import { importPrivateSql } from './helpers/b24-transfer.mjs';
import { mkdtemp, tmpdir, join, fileUrl, readFile, writeFile, readdir, rm } from './helpers/b24-artifacts.mjs';

// Qualification of a procedure, not an operational publisher or a durability claim.
async function checkpointAndClose(client: Client) {
  const result = await client.execute('PRAGMA wal_checkpoint(TRUNCATE)');
  const row = result.rows[0];
  if (result.rows.length !== 1 || row?.busy !== 0 || row.log !== 0 || row.checkpointed !== 0) {
    throw new Error('WAL checkpoint incomplete');
  }
  client.close();
  return { busy: row.busy, log: row.log, checkpointed: row.checkpointed };
}

async function copyMainOnly(source: string, destination: string) {
  // Only private synthetic files in an owner-controlled directory; no sidecars copied.
  await writeFile(destination, await readFile(source), { flag: 'wx', mode: 0o600 });
}

describe('B2.4 typed transfer: standalone SQLite file gate', () => {
  let directory: string;
  const clients: Client[] = [];
  const open = (path: string) => {
    const client = createClient({ url: fileUrl(path), intMode: 'number' });
    clients.push(client);
    return client;
  };
  beforeAll(async () => { directory = await mkdtemp(join(tmpdir(), 'pea-b24-standalone-')); });
  afterAll(async () => {
    for (const client of clients) if (!client.closed) client.close();
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it('reopens only the closed checkpointed main file with the complete typed D1 inventory', async () => {
    const fixture = await recoveryFixture();
    let imported: Client | undefined;
    try {
      const expected = await inventory(d1Reader(fixture.db));
      const artifact = join(directory, 'typed.sql');
      await exportTypedSql(d1Reader(fixture.db), expected, artifact);
      const original = await readFile(artifact);
      const source = join(directory, 'imported.db');
      imported = await importPrivateSql(new TextDecoder().decode(original), source);
      expect((await imported.execute('PRAGMA journal_mode=WAL')).rows[0]?.journal_mode).toBe('wal');
      await imported.execute('PRAGMA wal_autocheckpoint=0');
      // Two real synthetic writes force WAL frames; restore the original value
      // before comparison (the driver optimizes an UPDATE to the same value away).
      const originalDecimal = (await imported.execute('SELECT decimal_text FROM b24_storage WHERE id=1')).rows[0]!.decimal_text;
      await imported.execute("UPDATE b24_storage SET decimal_text='synthetic WAL marker' WHERE id=1");
      await imported.execute({ sql: 'UPDATE b24_storage SET decimal_text=? WHERE id=1', args: [originalDecimal!] });
      expect((await readFile(source + '-wal')).length).toBeGreaterThan(32);
      expect(differences(expected, await inventory(libsqlReader(imported)))).toEqual([]);
      expect(await checkpointAndClose(imported)).toEqual({ busy: 0, log: 0, checkpointed: 0 });
      expect(imported.closed).toBe(true);

      const isolated = await mkdtemp(join(directory, 'main-only-'));
      const destination = join(isolated, 'copy.db');
      await copyMainOnly(source, destination);
      expect(await readdir(isolated)).toEqual(['copy.db']);
      const reopened = open(destination);
      // FK enforcement is per connection, so it must be re-enabled and checked.
      await reopened.execute('PRAGMA foreign_keys=ON');
      expect((await reopened.execute('PRAGMA foreign_keys')).rows[0]?.foreign_keys).toBe(1);
      expect(await integrity(reopened)).toEqual({ integrity: 'ok', foreignKeys: [] });
      expect(differences(expected, await inventory(libsqlReader(reopened)))).toEqual([]);
      expect((await reopened.execute('SELECT typeof(value) type, CAST(value AS TEXT) value FROM b24_storage WHERE id IN (4,5) ORDER BY id')).rows)
        .toMatchObject([{ type: 'integer', value: '9223372036854775807' }, { type: 'integer', value: '-9223372036854775808' }]);
      expect((await reopened.execute('SELECT hex(value) bytes, decimal_text FROM b24_storage WHERE id=6')).rows[0])
        .toMatchObject({ bytes: '00FF107F', decimal_text: '0' });
      await expect(reopened.execute('DELETE FROM transaction_events')).rejects.toThrow('immutable_transaction');
      expect(differences(expected, await inventory(d1Reader(fixture.db)))).toEqual([]);
      expect(await readFile(artifact)).toEqual(original);
    } finally {
      if (imported && !imported.closed) imported.close();
      await fixture.dispose();
    }
  }, 60000);

  it('detects loss from a main-only copy before checkpoint, despite valid integrity', async () => {
    const source = join(directory, 'pending.db');
    const writer = open(source);
    await writer.execute('CREATE TABLE synthetic_wal(value INTEGER)');
    expect((await writer.execute('PRAGMA journal_mode=WAL')).rows[0]?.journal_mode).toBe('wal');
    await writer.execute('PRAGMA wal_autocheckpoint=0');
    await writer.execute('INSERT INTO synthetic_wal VALUES (9007199254740993)');
    const expected = await inventory(libsqlReader(writer));
    expect((await readFile(source + '-wal')).length).toBeGreaterThan(32);
    const premature = join(directory, 'premature.db');
    await copyMainOnly(source, premature);
    const stale = open(premature);
    expect(await integrity(stale)).toEqual({ integrity: 'ok', foreignKeys: [] });
    expect((await stale.execute('SELECT COUNT(*) n FROM synthetic_wal')).rows[0]?.n).toBe(0);
    expect(differences(expected, await inventory(libsqlReader(stale))).length).toBeGreaterThan(0);
    stale.close();
    await checkpointAndClose(writer);
    const complete = join(directory, 'complete.db');
    await copyMainOnly(source, complete);
    const reopened = open(complete);
    expect(differences(expected, await inventory(libsqlReader(reopened)))).toEqual([]);
    expect((await reopened.execute('SELECT CAST(value AS TEXT) value FROM synthetic_wal')).rows[0]?.value).toBe('9007199254740993');
  });

  it('refuses a busy checkpoint with a real pinned reader and succeeds after its release', async () => {
    const source = join(directory, 'busy.db');
    const writer = open(source);
    await writer.execute('CREATE TABLE synthetic_busy(value TEXT)');
    expect((await writer.execute('PRAGMA journal_mode=WAL')).rows[0]?.journal_mode).toBe('wal');
    await writer.execute('PRAGMA wal_autocheckpoint=0');
    await writer.execute('PRAGMA busy_timeout=0');
    await writer.execute("INSERT INTO synthetic_busy VALUES ('before')");
    const reader = open(source);
    const pinned = await reader.transaction('read');
    try {
      expect((await pinned.execute('SELECT value FROM synthetic_busy')).rows[0]?.value).toBe('before');
      await writer.execute("UPDATE synthetic_busy SET value='after'");
      const expected = await inventory(libsqlReader(writer));
      const destination = join(directory, 'blocked-copy.db');
      await expect((async () => {
        await checkpointAndClose(writer);
        await copyMainOnly(source, destination);
      })()).rejects.toThrow('WAL checkpoint incomplete');
      expect(writer.closed).toBe(false);
      expect(await readdir(directory)).not.toContain('blocked-copy.db');
      expect((await pinned.execute('SELECT value FROM synthetic_busy')).rows[0]?.value).toBe('before');
      await pinned.rollback();
      pinned.close();
      reader.close();
      await checkpointAndClose(writer);
      await copyMainOnly(source, destination);
      const reopened = open(destination);
      expect(differences(expected, await inventory(libsqlReader(reopened)))).toEqual([]);
      expect((await reopened.execute('SELECT value FROM synthetic_busy')).rows[0]?.value).toBe('after');
    } finally { pinned.close(); }
  });

  it('never overwrites an occupied copy destination', async () => {
    const source = join(directory, 'exclusive-source.db');
    const destination = join(directory, 'occupied.db');
    await writeFile(source, new TextEncoder().encode('synthetic source'), { flag: 'wx', mode: 0o600 });
    const existing = new TextEncoder().encode('synthetic existing');
    await writeFile(destination, existing, { flag: 'wx', mode: 0o600 });
    await expect(copyMainOnly(source, destination)).rejects.toThrow();
    expect([...await readFile(destination)]).toEqual([...existing]);
  });
});
