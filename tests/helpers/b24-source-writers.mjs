// Test-only cooperative writer. Not a production lock or a distributed fence.
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inventory, differences } from './b24-recovery.mjs';
import { exportTypedSql, qualifyTypedSql } from './b24-typed-transfer.mjs';

export function barrier() {
  let release;
  const promise = new Promise(resolve => { release = resolve; });
  return { promise, release };
}

export async function setupWriter(db) {
  await db.batch([
    db.prepare('CREATE TABLE synthetic_events(seq INTEGER PRIMARY KEY, operation_id TEXT UNIQUE NOT NULL, payload TEXT NOT NULL)'),
    db.prepare('CREATE TABLE synthetic_receipts(operation_id TEXT PRIMARY KEY, seq INTEGER UNIQUE NOT NULL REFERENCES synthetic_events(seq), payload TEXT NOT NULL)'),
  ]);
  return new SyntheticWriter(db);
}

class SyntheticWriter {
  state = 'running';
  epoch = 0;
  pending = new Set();
  failures = 0;
  admitted = 0;
  refused = 0;
  constructor(db) { this.db = db; }
  write(operation, payload, options = {}) {
    if (this.state !== 'running') {
      this.refused++;
      return Promise.reject(new Error('Synthetic writer stopped'));
    }
    this.admitted++;
    const task = (async () => {
      await options.gate;
      const statements = [
        this.db.prepare(`INSERT INTO synthetic_events(seq,operation_id,payload)
          SELECT (SELECT COALESCE(MAX(seq),0)+1 FROM synthetic_events),?,?
          WHERE NOT EXISTS (SELECT 1 FROM synthetic_events WHERE operation_id=?)`).bind(operation, payload, operation),
        this.db.prepare(`INSERT INTO synthetic_receipts(operation_id,seq,payload)
          SELECT operation_id,seq,payload FROM synthetic_events WHERE operation_id=?
          AND NOT EXISTS (SELECT 1 FROM synthetic_receipts WHERE operation_id=?)`).bind(operation, operation),
      ];
      if (options.fail) statements.push(this.db.prepare("INSERT INTO synthetic_events VALUES (NULL,NULL,'injected failure')"));
      statements.push(this.db.prepare('SELECT seq,payload FROM synthetic_receipts WHERE operation_id=?').bind(operation));
      const results = await this.db.batch(statements);
      const receipt = results.at(-1).results[0];
      assert.equal(receipt.payload, payload, 'Synthetic idempotency conflict');
      return { operation, seq: receipt.seq };
    })();
    this.pending.add(task);
    task.then(() => this.pending.delete(task), () => { this.pending.delete(task); this.failures++; });
    return task;
  }
  async pause() {
    assert.equal(this.state, 'running');
    this.state = 'stopping';
    this.epoch++;
    const results = await Promise.allSettled([...this.pending]);
    if (this.failures || results.some(result => result.status === 'rejected')) {
      this.state = 'faulted';
      throw new Error('Synthetic writer drain failed');
    }
    this.state = 'paused';
    return { epoch: this.epoch, admitted: this.admitted };
  }
  assertPaused(epoch = this.epoch) {
    if (this.state !== 'paused' || this.pending.size || epoch !== this.epoch) throw new Error('Source writer is not stably paused');
  }
  resume() {
    this.assertPaused();
    this.epoch++;
    this.state = 'running';
  }
}

// Every output belongs to this private disposable directory. Failed or stale
// captures are never returned as qualified, nor is an operational target published.
export async function qualifyStopped(writer, reader) {
  writer.assertPaused();
  const epoch = writer.epoch;
  const directory = await mkdtemp(join(tmpdir(), 'pea-b24-stopped-'));
  try {
    const expected = await inventory(reader);
    const artifact = join(directory, 'typed.sql');
    await exportTypedSql(reader, expected, artifact);
    const result = await qualifyTypedSql(artifact, expected, join(directory, 'never-published.db'));
    if (differences(expected, await inventory(reader)).length) throw new Error('Source changed during stopped capture');
    writer.assertPaused(epoch);
    return { ...result, snapshot: expected };
  } finally { await rm(directory, { recursive: true, force: true }); }
}

const measurements = [];
export async function measured(name, action) {
  const start = performance.now();
  const result = { name, status: 'failed' };
  try {
    result.details = await action();
    result.status = 'passed';
  } finally {
    result.durationMs = performance.now() - start;
    measurements.push(result);
  }
}

export async function saveMeasurements() {
  const path = process.env.B24_WRITER_RESULTS;
  if (!path) throw new Error('Set B24_WRITER_RESULTS before execution to retain all scenario measurements');
  await writeFile(path, JSON.stringify({ node: process.version, scenarios: measurements }, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  return path;
}
