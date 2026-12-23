// Synthetic source coordinator. All SQL goes to the parent's ID-free local D1.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { inventory, differences } from './b24-recovery.mjs';
import { exportTypedSql, qualifyTypedSql } from './b24-typed-transfer.mjs';

const input = await new Promise(resolve => process.once('message', resolve));
let serial = 0;
const pending = new Map();
process.on('message', message => {
  const task = pending.get(message.id);
  if (!task) return;
  pending.delete(message.id);
  message.error ? task.reject(new Error(message.error)) : task.resolve(message.results);
});
const rpc = (kind, statements) => new Promise((resolve, reject) => {
  const id = serial++;
  pending.set(id, { resolve, reject });
  process.send({ id, kind, statements });
});
const statement = (sql, args = []) => ({ sql, args });
const read = async (sql, args) => (await rpc('read', [statement(sql, args)]))[0];
const batch = statements => rpc('batch', statements);
const execute = (sql, args) => batch([statement(sql, args)]);
// Only these two technical tables and their associated objects are excluded;
// all business/migration/canary objects remain in the acquired exact comparison.
const filterCatalogue = sql => sql === 'SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'
  ? "SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE tbl_name NOT IN ('synthetic_cycle','synthetic_intents') ORDER BY type,name" : sql;
const reader = {
  read: sql => read(filterCatalogue(sql)),
  batch: statements => batch(statements.map(sql => statement(filterCatalogue(sql)))),
};
const control = async () => {
  const rows = await read('SELECT * FROM synthetic_cycle');
  assert.equal(rows.length, 1, 'Invalid source cycle singleton');
  return rows[0];
};
const crash = async point => {
  if (input.point === point) {
    await writeFile(join(input.directory, 'interrupted.json'), JSON.stringify({ point, pid: process.pid }), { flag: 'wx', mode: 0o600 });
    process.kill(process.pid, 'SIGKILL');
    await new Promise(() => {});
  }
};
const validate = async () => {
  const state = await control();
  const identity = await read('SELECT source_id FROM synthetic_identity WHERE id=1');
  assert.equal(identity.length, 1, 'Invalid source identity');
  assert.equal(state.source_id, identity[0].source_id, 'Source identity mismatch');
  assert.equal(state.run_id, 'synthetic-source-cycle', 'Run identity mismatch');
  assert(['running', 'stopping', 'paused', 'capturing', 'qualified'].includes(state.phase), 'Unknown source phase');
  const events = await read('SELECT * FROM synthetic_events ORDER BY seq');
  const receipts = await read('SELECT * FROM synthetic_receipts ORDER BY seq');
  const intents = await read('SELECT * FROM synthetic_intents ORDER BY operation_id');
  assert.equal(events.length, receipts.length, 'Event/receipt count mismatch');
  events.forEach((event, index) => {
    assert.equal(event.seq, index + 1, 'Non-contiguous source sequence');
    const receipt = receipts[index];
    assert.equal(receipt.seq, event.seq, 'Receipt sequence mismatch');
    assert.equal(receipt.operation_id, event.operation_id, 'Receipt operation mismatch');
    assert.equal(receipt.payload, event.payload, 'Receipt payload mismatch');
    const intent = intents.find(item => item.operation_id === event.operation_id);
    assert(intent && intent.payload === event.payload, 'Event without matching intent');
  });
  for (const intent of intents) {
    assert(['queued', 'done'].includes(intent.status), 'Invalid intent status');
    const receipt = receipts.find(item => item.operation_id === intent.operation_id);
    if (intent.status === 'done') assert(receipt, 'Done intent missing receipt');
    if (receipt) assert.equal(intent.payload, receipt.payload, 'Intent payload mismatch');
  }
  if (['paused', 'capturing', 'qualified'].includes(state.phase)) {
    assert(intents.every(intent => intent.status === 'done'), 'Paused source has pending intent');
    assert.equal(state.cutoff, events.length, 'Paused cutoff mismatch');
  }
  return { state, events, intents };
};
const apply = async intent => {
  await batch([
    statement(`INSERT INTO synthetic_events(seq,operation_id,payload)
      SELECT (SELECT COALESCE(MAX(seq),0)+1 FROM synthetic_events),?,?
      WHERE NOT EXISTS (SELECT 1 FROM synthetic_events WHERE operation_id=?)`, [intent.operation_id, intent.payload, intent.operation_id]),
    statement(`INSERT INTO synthetic_receipts(operation_id,seq,payload)
      SELECT operation_id,seq,payload FROM synthetic_events WHERE operation_id=?
      AND NOT EXISTS (SELECT 1 FROM synthetic_receipts WHERE operation_id=?)`, [intent.operation_id, intent.operation_id]),
    statement("UPDATE synthetic_intents SET status='done' WHERE operation_id=?", [intent.operation_id]),
  ]);
};
const admit = async number => {
  assert.equal((await control()).phase, 'running', 'Source admissions closed');
  const operation = `synthetic-operation-${number}`;
  await execute("INSERT OR IGNORE INTO synthetic_intents VALUES (?,?,'queued')", [operation, operation]);
  assert.equal((await read('SELECT payload FROM synthetic_intents WHERE operation_id=?', [operation]))[0].payload,
    operation, 'Persisted intent conflicts with requested operation');
  return { operation_id: operation, payload: operation };
};
const pause = () => execute(`UPDATE synthetic_cycle SET phase='paused',
  cutoff=(SELECT COUNT(*) FROM synthetic_events),artifact=NULL`);
const qualify = async () => {
  const state = await control();
  assert.equal(state.phase, 'paused', 'Source not paused');
  const name = `capture-${state.epoch}.sql`;
  await execute("UPDATE synthetic_cycle SET phase='capturing',artifact=?", [name]);
  const expected = await inventory(reader);
  const path = join(input.directory, name);
  await exportTypedSql(reader, expected, path);
  await crash('capture-written');
  await qualifyTypedSql(path, expected, join(input.directory, 'never-published.db'));
  assert.deepEqual(differences(expected, await inventory(reader)), [], 'Source drift during capture');
  await execute("UPDATE synthetic_cycle SET phase='qualified'");
  await crash('qualified-before-ack');
};
const verifyQualified = async state => {
  assert.equal(state.artifact, `capture-${state.epoch}.sql`, 'Unexpected source artifact');
  const expected = await inventory(reader);
  await qualifyTypedSql(join(input.directory, state.artifact), expected, join(input.directory, 'never-published.db'));
};

try {
  if (input.action === 'initialize') {
    await batch([
      statement('CREATE TABLE synthetic_events(seq INTEGER PRIMARY KEY,operation_id TEXT UNIQUE NOT NULL,payload TEXT NOT NULL)'),
      statement('CREATE TABLE synthetic_receipts(operation_id TEXT PRIMARY KEY,seq INTEGER UNIQUE NOT NULL REFERENCES synthetic_events(seq),payload TEXT NOT NULL)'),
      statement('CREATE TABLE synthetic_identity(id INTEGER PRIMARY KEY CHECK(id=1),source_id TEXT NOT NULL)'),
      statement("INSERT INTO synthetic_identity VALUES (1,'synthetic-b24-source')"),
      statement("CREATE TABLE synthetic_cycle(id INTEGER PRIMARY KEY CHECK(id=1),run_id TEXT NOT NULL,source_id TEXT NOT NULL,phase TEXT NOT NULL,epoch INTEGER NOT NULL CHECK(epoch>=0),cutoff INTEGER NOT NULL CHECK(cutoff>=0),artifact TEXT)"),
      statement("INSERT INTO synthetic_cycle VALUES (1,'synthetic-source-cycle','synthetic-b24-source','running',1,0,NULL)"),
      statement("CREATE TABLE synthetic_intents(operation_id TEXT PRIMARY KEY,payload TEXT NOT NULL,status TEXT NOT NULL CHECK(status IN ('queued','done')))"),
    ]);
    for (let number = 1; number <= 4; number++) await apply(await admit(number));
  } else {
    let { state, intents } = await validate();
    if (input.action === 'cycle') {
      const intent = await admit(5);
      await execute("UPDATE synthetic_cycle SET phase='stopping'");
      await crash('admitted-before-commit');
      await apply(intent);
      await crash('committed-before-ack');
      await pause();
      await crash('paused');
      await qualify();
    } else if (input.action === 'recover') {
      // Reconciliation is an explicit command. It never reopens admissions.
      if (['running', 'stopping'].includes(state.phase)) {
        await execute("UPDATE synthetic_cycle SET phase='stopping'");
        for (const intent of intents.filter(intent => intent.status === 'queued')) await apply(intent);
        await pause();
      } else if (state.phase === 'capturing') {
        // The abandoned SQL remains private and unaccepted; use a new epoch/name.
        await execute("UPDATE synthetic_cycle SET phase='paused',epoch=epoch+1,artifact=NULL");
      } else if (state.phase === 'qualified') {
        await verifyQualified(state);
      }
      await validate();
    } else if (input.action === 'capture') {
      await qualify();
    } else if (input.action === 'resume') {
      assert(['paused', 'qualified'].includes(state.phase), 'Resume requires a reconciled closed source');
      if (state.phase === 'qualified') await verifyQualified(state);
      await execute("UPDATE synthetic_cycle SET phase='running',epoch=epoch+1,artifact=NULL");
      await apply(await admit(6));
      await apply(await admit(5)); // Retry the uncertain operation without a duplicate.
    } else if (input.action === 'append') {
      await apply(await admit(6));
    } else throw new Error('Unknown synthetic source action');
  }
  const result = await validate();
  console.log(JSON.stringify({ pid: process.pid, phase: result.state.phase, events: result.events.length, artifact: result.state.artifact }));
  process.disconnect();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
  process.disconnect();
}
