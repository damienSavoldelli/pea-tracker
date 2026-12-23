import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createClient, type Client } from '@libsql/client';
import { randomBytes, mkdtemp, readFile, readdir, rm, stat, writeFile, tmpdir, join, fileUrl } from './helpers/b24-artifacts.mjs';
import { recoveryFixture, reader, other, selection } from './helpers/b24-fixture';
import { d1Reader, libsqlReader, inventory, differences, saveAuthenticated, recoverAuthenticated, restoreSnapshot, integrity,
  type Snapshot } from './helpers/b24-recovery.mjs';

describe('B2.4 synthetic local snapshot / authenticated recovery (no migration runner)', () => {
  let f: Awaited<ReturnType<typeof recoveryFixture>>;
  let directory: string;
  let snapshot: Snapshot;
  let recovered: Snapshot;
  const clients: Client[] = [];
  const key = randomBytes(32);
  const encode = (value: string) => new TextEncoder().encode(value);
  const decode = (value: Uint8Array) => new TextDecoder().decode(value);
  let sequence = 0;
  async function restore() {
    const path = join(directory, `restored-${sequence++}.db`);
    await restoreSnapshot(recovered, snapshot, path);
    const client = createClient({ url: fileUrl(path), intMode: 'number' });
    clients.push(client);
    await client.execute('PRAGMA foreign_keys=ON');
    return { client, path };
  }
  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'pea-b24-'));
    f = await recoveryFixture();
    snapshot = await inventory(d1Reader(f.db));
    const bytes = encode(JSON.stringify(snapshot));
    const backup = join(directory, 'snapshot.aes');
    await saveAuthenticated(backup, bytes, key);
    const plaintext = await recoverAuthenticated(backup, key);
    expect(new Uint8Array(plaintext)).toEqual(bytes);
    recovered = JSON.parse(decode(plaintext)) as Snapshot;
  }, 30000);
  afterAll(async () => {
    for (const client of clients) client.close();
    await f?.dispose();
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  it('recovers bytes from an exclusive 0600 authenticated artifact in a 0700 owned directory', async () => {
    expect((await stat(directory)).mode & 0o777).toBe(0o700);
    const path = join(directory, 'snapshot.aes');
    expect((await stat(path)).mode & 0o777).toBe(0o600);
    const ciphertext = await readFile(path);
    expect(decode(ciphertext).includes('synthetic-owner')).toBe(false);
    expect(differences(snapshot, recovered)).toEqual([]);
    await expect(saveAuthenticated(path, encode('overwrite'), key)).rejects.toMatchObject({ code: 'EEXIST' });
    expect(await readFile(path)).toEqual(ciphertext);
  });

  it.each(['header', 'nonce', 'tag', 'ciphertext', 'truncated', 'wrong-key'] as const)('rejects %s without creating plaintext or modifying artifacts', async point => {
    const input = await readFile(join(directory, 'snapshot.aes'));
    const damaged = new Uint8Array(input);
    const headerLength = encode('PEA-B24-AES256GCM-v1\n').length;
    const offset = { header: 0, nonce: headerLength, tag: headerLength + 12, ciphertext: damaged.length - 1, truncated: 0, 'wrong-key': 0 }[point];
    if (!['wrong-key', 'truncated'].includes(point)) damaged[offset] = damaged[offset]! ^ 1;
    const path = join(directory, `negative-${point}.aes`);
    await writeFile(path, point === 'truncated' ? damaged.subarray(0, headerLength + 10) : damaged, { flag: 'wx', mode: 0o600 });
    const before = await readdir(directory);
    await expect(recoverAuthenticated(path, point === 'wrong-key' ? randomBytes(32) : key)).rejects.toThrow();
    expect(await readdir(directory)).toEqual(before);
    expect(new Uint8Array(await readFile(path))).toEqual(point === 'truncated' ? damaged.subarray(0, headerLength + 10) : damaged);
  });

  it('restores every catalogue object, migration history, typed row and multiplicity from the artifact', async () => {
    const { client, path } = await restore();
    expect((await stat(path)).mode & 0o777).toBe(0o600);
    expect(await integrity(client)).toEqual({ integrity: 'ok', foreignKeys: [] });
    expect(differences(snapshot, await inventory(libsqlReader(client)))).toEqual([]);
    // Independent direct reads ensure a shared comparator defect cannot fake the round-trip.
    expect((await client.execute('SELECT name FROM d1_migrations ORDER BY id')).rows.map(row => row.name)).toHaveLength(9);
    expect((await client.execute('SELECT version FROM transaction_journals ORDER BY portfolio_id')).rows.map(row => row.version)).toEqual([1, 1]);
    expect((await client.execute('SELECT COUNT(*) n FROM transaction_events')).rows[0]!.n).toBe(2);
    const bigint = createClient({ url: fileUrl(path), intMode: 'bigint' }); clients.push(bigint);
    const values = (await bigint.execute('SELECT id,value,typeof(value) type,decimal_text,json_text FROM b24_storage ORDER BY id')).rows;
    expect(values.map(row => row.type)).toEqual(['null', 'text', 'text', 'integer', 'integer', 'blob']);
    expect(values.map(row => row.value)).toEqual([null, '', 'null', 9223372036854775807n, -9223372036854775808n, new Uint8Array([0, 255, 16, 127]).buffer]);
    expect(values[0]!.decimal_text).toBe('3.1200');
    expect(values[0]!.json_text).toBe('{ "a": 1, "b": null }');
    expect((await client.execute('SELECT value FROM b24_multiset ORDER BY value')).rows.map(row => row.value)).toEqual(['distinct', 'duplicate', 'duplicate']);
    expect((await client.execute('SELECT * FROM b24_empty')).rows).toEqual([]);
    for (const sql of ["DELETE FROM transaction_events", "UPDATE transaction_journals SET version=version+2", "UPDATE financial_approvals SET subject='synthetic-wrong-owner'",
      "DELETE FROM portfolios", "DELETE FROM quotation_observations"]) await expect(client.execute(sql)).rejects.toThrow();
    await expect(client.execute("INSERT INTO opening_positions(revision,instrument_id,quantity,declared_pru,currency,provenance_json) VALUES (999,'missing','1','1','EUR','{}')")).rejects.toThrow();
  });

  it('preserves independent domain projections, all owner pages, archives, approval states and original receipt without writes', async () => {
    const { client } = await restore();
    const target = f.restored(client);
    const beforeSource = await inventory(d1Reader(f.db));
    const beforeTarget = await inventory(libsqlReader(client));
    for (const principal of [reader, other]) {
      let after: string | undefined;
      const visited: string[] = [];
      do {
        const input = after ? { limit: 1, after } : { limit: 1 };
        const expected = await f.sourceReads.list(principal, input);
        expect(await target.reads.list(principal, input)).toEqual(expected);
        for (const row of expected.data) {
          visited.push(row.id);
          expect(await target.reads.get(principal, row.id)).toEqual(await f.sourceReads.get(principal, row.id));
          expect(await target.reads.state(principal, row.id)).toEqual(await f.sourceReads.state(principal, row.id));
          expect(await target.reads.valuation(principal, row.id, selection)).toEqual(await f.sourceReads.valuation(principal, row.id, selection));
          expect(await target.transactions.get(row.id)).toEqual(await f.transactions.get(row.id));
        }
        after = expected.page.next_after ?? undefined;
      } while (after);
      expect(visited).toHaveLength(principal.subject === reader.subject ? 4 : 1);
    }
    expect((await target.reads.state(reader, f.real.id)).state.cash.amount).toBe('110.01');
    expect((await target.reads.state(reader, f.simulated.id)).state.positions[0]!.quantity).toBe('2.000000000001');
    expect((await target.reads.get(reader, f.archived.id)).portfolio.status).toBe('archived');
    expect(await target.historical.get(reader)).toEqual(await f.historicalService.get(reader));
    for (const [principal, id] of [[reader, f.foreign.id], [other, f.real.id]] as const) {
      for (const reads of [f.sourceReads, target.reads]) {
        await expect(reads.get(principal, id)).rejects.toMatchObject({ status: 404 });
        await expect(reads.state(principal, id)).rejects.toMatchObject({ status: 404 });
        await expect(reads.valuation(principal, id, selection)).rejects.toMatchObject({ status: 404 });
      }
    }
    const statuses: string[] = [];
    for (const intent of Object.values(f.intents)) {
      const expected = await f.approvals.get(intent.operation_id);
      expect(await target.approvals.get(intent.operation_id)).toEqual(expected);
      statuses.push(expected!.status);
    }
    expect(statuses).toEqual(['prepared', 'approved', 'consumed', 'consumed']);
    const intent = f.intents.consumed;
    const approval = (await target.approvals.get(intent.operation_id))!;
    const replayRow = await f.db.prepare('SELECT idempotency_key,canonical_input FROM transaction_outcomes WHERE portfolio_id=?').bind(f.real.id).first<{ idempotency_key: string; canonical_input: string }>();
    const replay = { subject: reader.subject, key: replayRow!.idempotency_key, canonical_input: replayRow!.canonical_input };
    const receipt = await target.transactions.replay(f.real.id, replay);
    expect(receipt).toEqual(await f.transactions.replay(f.real.id, replay));
    expect(receipt).toEqual(f.receipt);
    expect(receipt).not.toBeNull();
    expect(approval.proposal.digest).toBe(intent.proposal.digest);
    expect(differences(beforeSource, await inventory(d1Reader(f.db)))).toEqual([]);
    expect(differences(beforeTarget, await inventory(libsqlReader(client)))).toEqual([]);
  });

  it('refuses partial exports, interrupted imports and FK violations without publishing a target or residue', async () => {
    const partial = structuredClone(recovered);
    partial.tables.find(table => table.name === 'transaction_events')!.rows.pop();
    const path = join(directory, 'never-published.db');
    const before = await readdir(directory);
    await expect(restoreSnapshot(partial, snapshot, path)).rejects.toThrow('Incomplete or changed export');
    await expect(restoreSnapshot(recovered, snapshot, path, { failAfterRows: 4 })).rejects.toThrow('Synthetic partial import');
    const invalid = structuredClone(snapshot);
    const positions = invalid.tables.find(table => table.name === 'opening_positions')!;
    const column = positions.columns.findIndex(column => column.name === 'instrument_id');
    positions.rows[0]![column] = ['text', [...encode('synthetic-missing-instrument')].map(byte => byte.toString(16).padStart(2, '0')).join('').toUpperCase()];
    await expect(restoreSnapshot(invalid, invalid, path)).rejects.toThrow('Integrity/FK failure');
    expect(await readdir(directory)).toEqual(before);
  });

  it('refuses an occupied destination and never changes its valid existing database', async () => {
    const { client, path } = await restore();
    const before = await inventory(libsqlReader(client));
    const files = await readdir(directory);
    await expect(restoreSnapshot(recovered, snapshot, path)).rejects.toMatchObject({ code: 'EEXIST' });
    expect(differences(before, await inventory(libsqlReader(client)))).toEqual([]);
    expect(await readdir(directory)).toEqual(files);
  });

  it.each([
    ['decimal representation', "UPDATE b24_storage SET decimal_text='3.12' WHERE id=1"],
    ['JSON byte representation', `UPDATE b24_storage SET json_text='{"a":1,"b":null}' WHERE id=1`],
    ['NULL vs empty', "UPDATE b24_storage SET value='' WHERE id=1"],
    ['text null vs NULL', 'UPDATE b24_storage SET value=NULL WHERE id=3'],
    ['integer vs text', "UPDATE b24_storage SET value='9223372036854775807' WHERE id=4"],
    ['BLOB bytes', "UPDATE b24_storage SET value=X'00FF107E' WHERE id=6"],
    ['same counts different row', "UPDATE b24_multiset SET value='changed' WHERE value='distinct'"],
    ['missing duplicate', "DELETE FROM b24_multiset WHERE rowid=(SELECT min(rowid) FROM b24_multiset WHERE value='duplicate')"],
    ['extra row', "INSERT INTO b24_multiset VALUES ('extra')"],
  ])('detects %s in independently read stored data', async (_label, sql) => {
    const { client } = await restore();
    await client.execute(sql!);
    const actual = await inventory(libsqlReader(client));
    expect(actual.catalogue).toEqual(snapshot.catalogue);
    expect(differences(snapshot, actual).some(path => path.includes('.rows.'))).toBe(true);
  });

  it.each([
    ['schema', 'ALTER TABLE b24_multiset ADD COLUMN extra TEXT'],
    ['trigger', 'DROP TRIGGER transaction_event_advance'],
    ['index', 'DROP INDEX quotation_market_history'],
    ['extra empty table', 'CREATE TABLE b24_unknown(value TEXT)'],
    ['missing empty table', 'DROP TABLE b24_empty'],
  ])('detects changed %s even with unchanged business counts', async (_label, sql) => {
    const { client } = await restore();
    await client.execute(sql!);
    expect(differences(snapshot, await inventory(libsqlReader(client))).some(path => path.includes('.catalogue.'))).toBe(true);
  });

  it.each([
    ['owner', 'portfolio_registry_immutable', "UPDATE portfolios SET owner_subject='synthetic-wrong-owner'"],
    ['receipt', 'transaction_outcome_no_update', "UPDATE transaction_outcomes SET canonical_input=canonical_input || ' '"],
    ['receipt event JSON bytes', 'transaction_event_no_update', "UPDATE transaction_events SET event_json=' ' || event_json"],
    ['approval JSON bytes', 'financial_approval_immutable', "UPDATE financial_approvals SET proposal_json=' ' || proposal_json"],
  ])('detects changed %s with guards restored and equal row counts', async (_label, guard, sql) => {
    const { client } = await restore();
    const definition = snapshot.catalogue.find(object => object.name === guard)!.sql!;
    await client.execute(`DROP TRIGGER ${guard}`);
    await client.execute(sql!);
    await client.execute(definition);
    const actual = await inventory(libsqlReader(client));
    expect(actual.catalogue).toEqual(snapshot.catalogue);
    expect(actual.tables.map(table => table.rows.length)).toEqual(snapshot.tables.map(table => table.rows.length));
    expect(differences(snapshot, actual).some(path => path.includes('.rows.'))).toBe(true);
  });

  it('refuses REAL values and incomplete reads instead of granting a partial PASS', async () => {
    const { client } = await restore();
    await client.execute('UPDATE b24_storage SET value=1.5 WHERE id=1');
    await expect(inventory(libsqlReader(client))).rejects.toThrow('Unsupported SQLite storage type: real');
    const complete = d1Reader(f.db);
    await expect(inventory({ ...complete, batch: async sql => (await complete.batch(sql)).slice(1) })).rejects.toThrow('Incomplete or changed catalogue');
    expect(differences(snapshot, await inventory(d1Reader(f.db)))).toEqual([]);
  });
});
