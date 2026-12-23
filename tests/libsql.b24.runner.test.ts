import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createClient, type Client } from '@libsql/client';
import { randomBytes, mkdtemp, readFile, readdir, rm, writeFile, tmpdir, join, fileUrl } from './helpers/b24-artifacts.mjs';
import { recoveryFixture, reader, other, selection } from './helpers/b24-fixture';
import { d1Reader, libsqlReader, inventory, differences, integrity, saveAuthenticated, type Snapshot } from './helpers/b24-recovery.mjs';
import { digest, snapshotId, runSnapshot, terminateChild, type RunnerInput } from './helpers/b24-runner.mjs';

describe('B2.4 minimal local synthetic snapshot runner', () => {
  let fixture: Awaited<ReturnType<typeof recoveryFixture>>;
  let root: string;
  let expected: Snapshot;
  const key = randomBytes(32);
  const clients: Client[] = [];
  const connect = (path: string) => {
    const client = createClient({ url: fileUrl(path), intMode: 'number' });
    clients.push(client);
    return client;
  };
  async function input(): Promise<RunnerInput> {
    const directory = await mkdtemp(join(root, 'run-'));
    const artifact = join(directory, 'snapshot.aes');
    await saveAuthenticated(artifact, new TextEncoder().encode(JSON.stringify({ sourceId: 'synthetic-d1-source', snapshot: expected })), key);
    return { directory, expected, key, identity: { runId: 'synthetic-run-1', sourceId: 'synthetic-d1-source',
      snapshotId: snapshotId(expected), artifactId: digest(await readFile(artifact)) } };
  }
  async function assertPublished(request: RunnerInput) {
    const path = join(request.directory, 'result.db');
    const client = connect(path);
    expect(await integrity(client)).toEqual({ integrity: 'ok', foreignKeys: [] });
    expect((await client.execute('SELECT * FROM b24_runner_history')).rows.map(row => ({ ...row }))).toEqual([{
      run_id: request.identity.runId, source_id: request.identity.sourceId, snapshot_id: request.identity.snapshotId,
      artifact_id: request.identity.artifactId, status: 'complete',
    }]);
    // Independent SQL checks cover history, financial rows and literal values.
    expect((await client.execute('SELECT id,name,applied_at FROM d1_migrations ORDER BY id')).rows.map(row => ({ ...row })))
      .toEqual((await fixture.db.prepare('SELECT id,name,applied_at FROM d1_migrations ORDER BY id').all()).results);
    expect((await client.execute('SELECT COUNT(*) n FROM d1_migrations')).rows[0]!.n).toBe(9);
    for (const table of ['transaction_events', 'transaction_outcomes', 'transaction_journals', 'financial_approvals']) {
      expect((await client.execute(`SELECT * FROM ${table} ORDER BY 1`)).rows.map(row => ({ ...row })))
        .toEqual((await fixture.db.prepare(`SELECT * FROM ${table} ORDER BY 1`).all()).results);
    }
    expect((await client.execute('SELECT version FROM transaction_journals ORDER BY portfolio_id')).rows.map(row => row.version)).toEqual([1, 1]);
    expect((await client.execute('SELECT COUNT(*) n FROM transaction_events')).rows[0]!.n).toBe(2);
    expect((await client.execute('SELECT decimal_text,json_text FROM b24_storage WHERE id=1')).rows[0])
      .toMatchObject({ decimal_text: '3.1200', json_text: '{ "a": 1, "b": null }' });
    const target = fixture.restored(client);
    expect((await target.reads.state(reader, fixture.real.id)).state.cash.amount).toBe('110.01');
    expect((await target.reads.state(reader, fixture.simulated.id)).state.positions[0]!.quantity).toBe('2.000000000001');
    expect(await target.reads.valuation(reader, fixture.real.id, selection)).toEqual(await fixture.sourceReads.valuation(reader, fixture.real.id, selection));
    expect(await target.historical.get(reader)).toEqual(await fixture.historicalService.get(reader));
    expect((await target.reads.get(reader, fixture.archived.id)).portfolio.status).toBe('archived');
    await expect(target.reads.get(other, fixture.real.id)).rejects.toMatchObject({ status: 404 });
    const replay = await fixture.db.prepare('SELECT idempotency_key,canonical_input FROM transaction_outcomes WHERE portfolio_id=?')
      .bind(fixture.real.id).first<{ idempotency_key: string; canonical_input: string }>();
    expect(await target.transactions.replay(fixture.real.id, { subject: reader.subject, key: replay!.idempotency_key, canonical_input: replay!.canonical_input })).toEqual(fixture.receipt);
    client.close();
  }
  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), 'pea-b24-runner-'));
    fixture = await recoveryFixture();
    expected = await inventory(d1Reader(fixture.db));
  }, 30000);
  afterAll(async () => {
    for (const client of clients) client.close();
    if (fixture) {
      expect(differences(expected, await inventory(d1Reader(fixture.db)))).toEqual([]);
      await fixture.dispose();
    }
    if (root) await rm(root, { recursive: true, force: true });
  });

  it('publishes data and one separate success atomically, then replays with fresh clients', async () => {
    const request = await input();
    const artifact = await readFile(join(request.directory, 'snapshot.aes'));
    expect(await runSnapshot(request)).toEqual({ path: join(request.directory, 'result.db'), replayed: false });
    await assertPublished(request);
    const before = await readFile(join(request.directory, 'result.db'));
    expect((await runSnapshot(request)).replayed).toBe(true);
    expect(await readFile(join(request.directory, 'result.db'))).toEqual(before);
    expect(await readFile(join(request.directory, 'snapshot.aes'))).toEqual(artifact);
    await assertPublished(request);
  });

  it('rolls back a partial import and retries without a published half state', async () => {
    const request = await input();
    await expect(runSnapshot({ ...request, failAfterRows: 4 })).rejects.toThrow('Synthetic partial import');
    expect(await readdir(request.directory)).toEqual(['snapshot.aes']);
    expect((await runSnapshot(request)).replayed).toBe(false);
    await assertPublished(request);
  });

  it.each(['before-publication', 'after-publication'] as const)('resumes injected interruption %s without duplicate success or receipt', async point => {
    const request = await input();
    await expect(runSnapshot({ ...request, interrupt: boundary => { if (boundary === point) throw new Error('Injected interruption'); } })).rejects.toThrow('Injected interruption');
    expect((await readdir(request.directory)).includes('result.db')).toBe(point === 'after-publication');
    expect((await runSnapshot(request)).replayed).toBe(point === 'after-publication');
    await assertPublished(request);
  });

  it.each(['before-publication', 'after-publication'] as const)('resumes from another process after actual controlled SIGKILL %s', async point => {
    const request = await input();
    expect(await terminateChild(request, point)).toEqual({ code: null, signal: 'SIGKILL' });
    const files = await readdir(request.directory);
    const abandoned = files.filter(name => name.startsWith('.b24-runner-'));
    expect(abandoned).toHaveLength(1);
    expect(files.includes('result.db')).toBe(point === 'after-publication');
    expect((await runSnapshot(request)).replayed).toBe(point === 'after-publication');
    expect((await readdir(request.directory)).filter(name => name.startsWith('.b24-runner-'))).toEqual(abandoned);
    await assertPublished(request);
  });

  it('allows one bounded concurrent publisher and one idempotent follower', async () => {
    const request = await input();
    const results = await Promise.all([runSnapshot(request), runSnapshot(request)]);
    expect(results.map(result => result.replayed).sort()).toEqual([false, true]);
    await assertPublished(request);
  });

  it('refuses an incompatible concurrent identity without replacing the winner', async () => {
    const request = await input();
    let release!: () => void;
    const held = new Promise<void>(resolve => { release = resolve; });
    let reached!: () => void;
    const ready = new Promise<void>(resolve => { reached = resolve; });
    const incompatible = runSnapshot({ ...request, identity: { ...request.identity, runId: 'synthetic-other-run' }, interrupt: async point => {
      if (point === 'before-publication') { reached(); await held; }
    } });
    await Promise.race([ready, incompatible.then(() => { throw new Error('Publisher unexpectedly finished before release'); })]);
    await runSnapshot(request);
    release();
    await expect(incompatible).rejects.toThrow('Incompatible execution identity/history');
    await assertPublished(request);
  });

  it.each(['runId', 'sourceId', 'snapshotId', 'artifactId'] as const)('refuses incompatible %s and preserves the published file', async field => {
    const request = await input();
    await runSnapshot(request);
    const before = await readFile(join(request.directory, 'result.db'));
    const changed = ['snapshotId', 'artifactId'].includes(field) ? '0'.repeat(64) : 'incompatible';
    await expect(runSnapshot({ ...request, identity: { ...request.identity, [field]: changed } })).rejects.toThrow();
    expect(await readFile(join(request.directory, 'result.db'))).toEqual(before);
  });

  it('refuses an occupied unknown destination without modifying it', async () => {
    const request = await input();
    const bytes = new TextEncoder().encode('synthetic unknown existing data');
    await writeFile(join(request.directory, 'result.db'), bytes, { flag: 'wx', mode: 0o600 });
    await expect(runSnapshot(request)).rejects.toThrow();
    expect(new Uint8Array(await readFile(join(request.directory, 'result.db')))).toEqual(bytes);
  });

  it.each(['artifact', 'source', 'snapshot', 'history-row', 'history-schema', 'history-trigger', 'data'] as const)('refuses altered %s without admitting a completed run', async alteration => {
    const request = await input();
    await runSnapshot(request);
    if (['artifact', 'source', 'snapshot'].includes(alteration)) {
      const path = join(request.directory, 'snapshot.aes');
      const bytes = new Uint8Array(await readFile(path));
      await rm(path, { recursive: false, force: false });
      if (alteration === 'artifact') { bytes[bytes.length - 1] = bytes[bytes.length - 1]! ^ 1; await writeFile(path, bytes, { flag: 'wx', mode: 0o600 }); }
      else {
        const snapshot = structuredClone(expected);
        if (alteration === 'snapshot') snapshot.tables.find(table => table.name === 'b24_empty')!.rows.push([['text', '41']]);
        await saveAuthenticated(path, new TextEncoder().encode(JSON.stringify({ sourceId: alteration === 'source' ? 'unexpected-source' : request.identity.sourceId, snapshot })), key);
        request.identity.artifactId = digest(await readFile(path));
      }
    } else {
      const client = connect(join(request.directory, 'result.db'));
      const sql = { 'history-row': "UPDATE b24_runner_history SET status='complete',run_id='tampered'",
        'history-schema': 'ALTER TABLE b24_runner_history ADD COLUMN extra TEXT',
        'history-trigger': 'CREATE TRIGGER runner_unknown AFTER INSERT ON b24_runner_history BEGIN SELECT 1; END',
        data: "UPDATE b24_storage SET decimal_text='3.1201' WHERE id=1" };
      await client.execute(sql[alteration as keyof typeof sql]); client.close();
    }
    const before = await readFile(join(request.directory, 'result.db'));
    await expect(runSnapshot(request)).rejects.toThrow();
    expect(await readFile(join(request.directory, 'result.db'))).toEqual(before);
  });

  it('refuses a reserved history table in the source snapshot before writing', async () => {
    const request = await input();
    const modified = structuredClone(expected);
    modified.catalogue.push({ type: 'table', name: 'b24_runner_history', tbl_name: 'b24_runner_history', sql: 'CREATE TABLE b24_runner_history(x)' });
    await expect(runSnapshot({ ...request, expected: modified, identity: { ...request.identity, snapshotId: snapshotId(modified) } })).rejects.toThrow('Reserved execution history');
    expect(await readdir(request.directory)).toEqual(['snapshot.aes']);
  });
});
