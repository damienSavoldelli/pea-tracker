import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { openLocalD1, type LocalD1 } from './helpers/d1-local.mjs';
import { d1Reader, inventory, differences, type Reader, type Snapshot } from './helpers/b24-recovery.mjs';
import { exportTypedSql } from './helpers/b24-typed-transfer.mjs';
import { barrier, setupWriter, qualifyStopped, measured, saveMeasurements, type SyntheticWriter } from './helpers/b24-source-writers.mjs';
import { mkdtemp, tmpdir, join, readdir, rm } from './helpers/b24-artifacts.mjs';

describe('B2.4 source coherence and synthetic writer lifecycle', () => {
  let local: LocalD1;
  let directory: string;
  let writer: SyntheticWriter;
  let reader: Reader;
  let serial = 0;
  const reset = async () => {
    if (writer?.state === 'running') await writer.pause();
    await local.db.batch([
      local.db.prepare('DROP TABLE IF EXISTS synthetic_receipts'),
      local.db.prepare('DROP TABLE IF EXISTS synthetic_events'),
      local.db.prepare('DROP TABLE IF EXISTS synthetic_extra'),
    ]);
    writer = await setupWriter(local.db);
  };
  const path = () => join(directory, `capture-${serial++}.sql`);
  const onceBeforeBatch = (action: () => Promise<unknown>): Reader => {
    let fired = false;
    return { read: sql => reader.read(sql), batch: async sql => {
      if (!fired) { fired = true; await action(); }
      return reader.batch(sql);
    } };
  };
  const eventCount = (snapshot: Snapshot) => snapshot.tables.find(t => t.name === 'synthetic_events')!.rows.length;
  const rows = async () => (await local.db.prepare(`SELECT e.seq,e.operation_id,e.payload,r.payload receipt
    FROM synthetic_events e LEFT JOIN synthetic_receipts r ON r.seq=e.seq AND r.operation_id=e.operation_id ORDER BY e.seq`).all()).results;
  beforeAll(async () => {
    directory = await mkdtemp(join(tmpdir(), 'pea-b24-writers-'));
    local = await openLocalD1();
    reader = d1Reader(local.db);
  }, 60000);
  afterAll(async () => {
    // Persist metrics even on a failed scenario, independently of console capture.
    try { console.log('B24_WRITER_RESULTS ' + await saveMeasurements()); }
    finally {
      await local?.cleanup();
      if (directory) await rm(directory, { recursive: true, force: true });
    }
  });

  it('keeps an actual D1 batch capture coherent while an atomic write is outstanding', () => measured('concurrent-batches', async () => {
    await reset();
    await writer.write('synthetic-1', 'one');
    const before = await inventory(reader);
    const gate = barrier();
    const write = writer.write('synthetic-2', 'two', { gate: gate.promise });
    let overlap = false;
    const concurrent: Reader = { read: sql => reader.read(sql), batch: async sql => {
      overlap = writer.pending.size === 1;
      // Both real D1 batches are submitted before awaiting either one.
      const capture = reader.batch(sql);
      gate.release();
      const [result] = await Promise.all([capture, write]);
      return result;
    } };
    const captured = await inventory(concurrent);
    const after = await inventory(reader);
    expect(overlap).toBe(true);
    expect(eventCount(before)).toBe(1);
    expect(eventCount(after)).toBe(2);
    expect(differences(before, captured).length === 0 || differences(after, captured).length === 0).toBe(true);
    expect((await rows()).map(r => [r.seq, r.operation_id, r.payload, r.receipt]))
      .toEqual([[1, 'synthetic-1', 'one', 'one'], [2, 'synthetic-2', 'two', 'two']]);
    return { acceptedWrites: 2, coherentCapturedEvents: eventCount(captured), finalEvents: 2, outstandingOverlap: overlap };
  }));

  it('rejects row drift between metadata discovery and capture before creating SQL', () => measured('row-drift', async () => {
    await reset();
    const expected = await inventory(reader);
    const artifact = path();
    await expect(exportTypedSql(onceBeforeBatch(() => writer.write('synthetic-drift', 'drift')), expected, artifact))
      .rejects.toThrow('Source changed before typed export');
    expect(await readdir(directory)).not.toContain(artifact.split('/').at(-1));
    expect(await rows()).toHaveLength(1);
    return { rejectedCaptures: 1, preservedCommittedEvents: 1 };
  }));

  it('rejects catalogue drift inside the discovery/capture boundary', () => measured('schema-drift', async () => {
    await reset();
    const expected = await inventory(reader);
    const artifact = path();
    await expect(exportTypedSql(onceBeforeBatch(() => local.db.prepare('CREATE TABLE synthetic_extra(value TEXT)').run()), expected, artifact))
      .rejects.toThrow('Incomplete or changed catalogue');
    expect(await readdir(directory)).not.toContain(artifact.split('/').at(-1));
    return { rejectedCaptures: 1, sourceSchemaMutationPreserved: true };
  }));

  it('refuses an injected torn reader even though each individual query succeeds', () => measured('torn-reader-injection', async () => {
    await reset();
    const expected = await inventory(reader);
    const broken: Reader = { read: sql => reader.read(sql), batch: async statements => {
      const results = [];
      for (const sql of statements) {
        results.push(await reader.read(sql));
        if (sql.startsWith('SELECT typeof(') && sql.endsWith('FROM "synthetic_events"')) await writer.write('synthetic-torn', 'torn');
      }
      return results;
    } };
    const artifact = path();
    await expect(exportTypedSql(broken, expected, artifact)).rejects.toThrow('Source changed before typed export');
    expect(await readdir(directory)).not.toContain(artifact.split('/').at(-1));
    expect((await rows())[0]?.receipt).toBe('torn');
    return { rejectedCaptures: 1, injectedNonAtomicReader: true, finalEvents: 1 };
  }));

  it('drains admitted work, freezes an exact prefix, then resumes without loss or duplicate receipts', () => measured('stop-stabilize-resume', async () => {
    await reset();
    const accepted = Array.from({ length: 24 }, (_, i) => `synthetic-op-${i + 1}`);
    for (const operation of accepted.slice(0, 11)) await writer.write(operation, operation);
    const gate = barrier();
    const inFlight = writer.write(accepted[11]!, accepted[11]!, { gate: gate.promise });
    const stopped = writer.pause();
    expect(writer.state).toBe('stopping');
    expect(writer.pending.size).toBe(1);
    await expect(writer.write('synthetic-refused-stopping', 'refused')).rejects.toThrow('Synthetic writer stopped');
    gate.release();
    await inFlight;
    await stopped;
    expect(writer.state).toBe('paused');
    expect(writer.pending.size).toBe(0);
    const stable = await inventory(reader);
    expect(eventCount(stable)).toBe(12);
    await expect(writer.write('synthetic-refused-paused', 'refused')).rejects.toThrow('Synthetic writer stopped');
    expect(differences(stable, await inventory(reader))).toEqual([]);
    const qualified = await qualifyStopped(writer, reader);
    expect(qualified.compared).toBe(true);
    expect(qualified.published).toBe(false);
    expect(differences(stable, qualified.snapshot)).toEqual([]);
    writer.resume();
    const retry = await writer.write(accepted[11]!, accepted[11]!);
    expect(retry.seq).toBe(12);
    for (const operation of accepted.slice(12)) await writer.write(operation, operation);
    await writer.pause();
    const final = await rows();
    expect(final.map(r => [r.seq, r.operation_id, r.payload, r.receipt]))
      .toEqual(accepted.map((operation, i) => [i + 1, operation, operation, operation]));
    expect((await local.db.prepare('SELECT COUNT(*) n FROM synthetic_receipts').first<{ n: number }>())?.n).toBe(24);
    expect(writer.admitted).toBe(25);
    expect(writer.refused).toBe(2);
    const replay = await qualifyStopped(writer, reader);
    expect(eventCount(replay.snapshot)).toBe(24);
    return { admittedCalls: 25, uniqueCommittedOperations: 24, replayCalls: 1, refusedCalls: 2,
      stablePrefixEvents: 12, finalEvents: 24, finalReceipts: 24, lost: 0, duplicates: 0 };
  }));

  it('refuses an unpaused source and detects a writer bypassing the cooperative gate after capture', () => measured('bypass-and-unpaused', async () => {
    await reset();
    await expect(qualifyStopped(writer, reader)).rejects.toThrow('Source writer is not stably paused');
    await writer.pause();
    let batch = 0;
    const bypass: Reader = { read: sql => reader.read(sql), batch: async statements => {
      const result = await reader.batch(statements);
      // First inventory establishes the reference; the second belongs to export.
      if (++batch === 2) await local.db.batch([
        local.db.prepare("INSERT INTO synthetic_events VALUES (1,'synthetic-bypass','bypass')"),
        local.db.prepare("INSERT INTO synthetic_receipts VALUES ('synthetic-bypass',1,'bypass')"),
      ]);
      return result;
    } };
    await expect(qualifyStopped(writer, bypass)).rejects.toThrow('Source changed during stopped capture');
    expect((await rows())[0]?.receipt).toBe('bypass');
    return { rejectedCaptures: 2, bypassCommittedEventsPreserved: 1 };
  }));

  it('rolls back a failed in-flight atomic batch and refuses its pause acknowledgement', () => measured('drain-failure', async () => {
    await reset();
    const gate = barrier();
    const write = writer.write('synthetic-failure', 'failure', { gate: gate.promise, fail: true });
    const rejectedWrite = expect(write).rejects.toThrow();
    const stopped = writer.pause();
    const rejectedStop = expect(stopped).rejects.toThrow('Synthetic writer drain failed');
    gate.release();
    await rejectedWrite;
    await rejectedStop;
    expect(writer.state).toBe('faulted');
    expect(await rows()).toEqual([]);
    expect((await local.db.prepare('SELECT COUNT(*) n FROM synthetic_receipts').first<{ n: number }>())?.n).toBe(0);
    await expect(qualifyStopped(writer, reader)).rejects.toThrow('Source writer is not stably paused');
    return { failedAtomicWrites: 1, committedEvents: 0, committedReceipts: 0, pauseRefused: true };
  }));
});
