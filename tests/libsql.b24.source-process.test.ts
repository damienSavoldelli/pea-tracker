import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { openLocalD1, type LocalD1 } from './helpers/d1-local.mjs';
import { d1Reader, inventory, differences } from './helpers/b24-recovery.mjs';
import { measured, saveMeasurements } from './helpers/b24-source-writers.mjs';
import { sourceProcess, damageCapture } from './helpers/b24-source-process.mjs';
import { mkdtemp, tmpdir, join, readFile, readdir, rm } from './helpers/b24-artifacts.mjs';

const points = ['admitted-before-commit', 'committed-before-ack', 'paused', 'capture-written', 'qualified-before-ack'];
describe('B2.4 interrupted source coordinator and controlled recovery', () => {
  let local: LocalD1;
  const directories: string[] = [];
  const reset = async () => {
    await local.db.batch(['synthetic_receipts', 'synthetic_events', 'synthetic_identity', 'synthetic_intents', 'synthetic_cycle']
      .map(table => local.db.prepare(`DROP TABLE IF EXISTS ${table}`)));
    const directory = await mkdtemp(join(tmpdir(), 'pea-b24-source-process-'));
    directories.push(directory);
    await sourceProcess(local.db, directory, 'initialize');
    return directory;
  };
  const control = () => local.db.prepare('SELECT phase,epoch,cutoff,artifact FROM synthetic_cycle').first<{
    phase: string; epoch: number; cutoff: number; artifact: string | null;
  }>();
  const tuples = async () => (await local.db.prepare(`SELECT e.seq,e.operation_id,e.payload,r.payload receipt
    FROM synthetic_events e JOIN synthetic_receipts r ON r.seq=e.seq AND r.operation_id=e.operation_id ORDER BY e.seq`).all()).results
    .map(row => [row.seq, row.operation_id, row.payload, row.receipt]);
  const expected = (count: number) => Array.from({ length: count }, (_, i) => {
    const operation = `synthetic-operation-${i + 1}`;
    return [i + 1, operation, operation, operation];
  });
  beforeAll(async () => { local = await openLocalD1(); }, 60000);
  afterAll(async () => {
    try { console.log('B24_SOURCE_PROCESS_RESULTS ' + await saveMeasurements()); }
    finally {
      await local?.cleanup();
      for (const directory of directories) await rm(directory, { recursive: true, force: true });
    }
  });

  for (const point of points) it(`recovers after actual SIGKILL at ${point}`, () => measured(point, async () => {
    const directory = await reset();
    const interrupted = await sourceProcess(local.db, directory, 'cycle', point);
    expect(interrupted.signal).toBe('SIGKILL');
    const persisted = await control();
    expect(persisted?.phase).toBe(point === 'paused' ? 'paused' : point === 'capture-written' ? 'capturing'
      : point === 'qualified-before-ack' ? 'qualified' : 'stopping');
    expect(await tuples()).toEqual(expected(point === 'admitted-before-commit' ? 4 : 5));
    const recovered = await sourceProcess(local.db, directory, 'recover');
    expect(recovered.pid).not.toBe(interrupted.pid);
    expect(['paused', 'qualified']).toContain(recovered.phase);
    expect(recovered.events).toBe(5);
    expect(await tuples()).toEqual(expected(5));
    const beforeRetry = await inventory(d1Reader(local.db));
    const repeated = await sourceProcess(local.db, directory, 'recover');
    expect(repeated.pid).not.toBe(recovered.pid);
    expect(differences(beforeRetry, await inventory(d1Reader(local.db)))).toEqual([]);
    await expect(sourceProcess(local.db, directory, 'append')).rejects.toThrow('Source admissions closed');
    if (recovered.phase === 'paused') {
      const abandoned = point === 'capture-written' ? await readFile(join(directory, 'capture-1.sql')) : undefined;
      const capture = await sourceProcess(local.db, directory, 'capture');
      expect(capture.phase).toBe('qualified');
      if (abandoned) {
        expect(capture.artifact).toBe('capture-2.sql');
        expect(await readFile(join(directory, 'capture-1.sql'))).toEqual(abandoned);
      }
    }
    expect(await readdir(directory)).not.toContain('never-published.db');
    const resumed = await sourceProcess(local.db, directory, 'resume');
    expect(resumed.pid).not.toBe(recovered.pid);
    expect(resumed.phase).toBe('running');
    expect(await tuples()).toEqual(expected(6));
    expect((await local.db.prepare('SELECT COUNT(*) n FROM synthetic_receipts').first<{ n: number }>())?.n).toBe(6);
    expect((await local.db.prepare("SELECT COUNT(*) n FROM synthetic_intents WHERE status='done'").first<{ n: number }>())?.n).toBe(6);
    return { signal: interrupted.signal, interruptedPhase: persisted?.phase, recoveryPhase: recovered.phase,
      distinctCoordinatorProcesses: true, stableRecoveryRetry: true, refusedAutomaticAppend: true,
      finalEvents: 6, finalReceipts: 6, resolvedAdmittedOperation: 5, replayedOperation: 5, lost: 0, duplicates: 0 };
  }), 30000);

  for (const kind of ['identity', 'done-without-receipt', 'cutoff'] as const) {
    it(`refuses incompatible persisted state: ${kind}`, () => measured(`incompatible-${kind}`, async () => {
      const directory = await reset();
      if (kind === 'identity') await local.db.prepare("UPDATE synthetic_cycle SET source_id='synthetic-wrong-source'").run();
      if (kind === 'done-without-receipt') await local.db.prepare("INSERT INTO synthetic_intents VALUES ('synthetic-orphan','synthetic-orphan','done')").run();
      if (kind === 'cutoff') await local.db.prepare("UPDATE synthetic_cycle SET phase='paused',cutoff=99").run();
      const before = await inventory(d1Reader(local.db));
      await expect(sourceProcess(local.db, directory, 'recover')).rejects.toThrow(kind === 'identity' ? 'Source identity mismatch'
        : kind === 'cutoff' ? 'Paused cutoff mismatch' : 'Done intent missing receipt');
      await expect(sourceProcess(local.db, directory, 'resume')).rejects.toThrow();
      expect(differences(before, await inventory(d1Reader(local.db)))).toEqual([]);
      expect(await tuples()).toEqual(expected(4));
      return { recoveryRefused: true, resumeRefused: true, persistedSourceUnchanged: true, finalEvents: 4 };
    }), 30000);
  }

  it('revalidates persisted qualified SQL and refuses tampering without admitting recovery or resume', () => measured('qualified-artifact-tampered', async () => {
    const directory = await reset();
    await sourceProcess(local.db, directory, 'cycle', 'qualified-before-ack');
    const state = await control();
    await damageCapture(directory, state!.artifact!);
    const damaged = await readFile(join(directory, state!.artifact!));
    const before = await inventory(d1Reader(local.db));
    await expect(sourceProcess(local.db, directory, 'recover')).rejects.toThrow();
    await expect(sourceProcess(local.db, directory, 'resume')).rejects.toThrow();
    expect(differences(before, await inventory(d1Reader(local.db)))).toEqual([]);
    expect(await readFile(join(directory, state!.artifact!))).toEqual(damaged);
    expect(await readdir(directory)).not.toContain('never-published.db');
    return { signal: 'SIGKILL', recoveryRefused: true, resumeRefused: true, sourceAndDamagedArtifactUnchanged: true };
  }), 30000);
});
