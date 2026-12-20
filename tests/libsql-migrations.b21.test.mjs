// B2.1 only: no environment loader, network URL, application adapter or migration edits.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile, readdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createClient } from '@libsql/client';
const root = new URL('../migrations/', import.meta.url);
const files = (await readdir(root)).filter(n => /^000[1-9]_.*\.sql$/.test(n)).sort();
assert.equal(files.length, 9);
const sql = await Promise.all(files.map(n => readFile(new URL(n, root), 'utf8')));
const at = '2026-12-01T12:00:00.000Z';
const iid = '10000000-0000-4000-8000-000000000001';
const oid = '20000000-0000-4000-8000-000000000001';
const pid = '30000000-0000-4000-8000-000000000001';
const rows = async (c, q) => (await c.execute(q)).rows.map(r => ({ ...r }));
async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'pea-b21-'));
  const c = createClient({ url: pathToFileURL(join(dir, 'synthetic.db')).href });
  t.after(async () => { c.close(); await rm(dir, { recursive: true, force: true }); });
  await c.execute('PRAGMA foreign_keys=ON');
  assert.equal((await rows(c, 'PRAGMA foreign_keys'))[0].foreign_keys, 1);
  return c;
}
// Deliberate transaction boundary: raw executeMultiple alone is not a migration runner.
async function apply(c, n, suffix = '') {
  const tx = await c.transaction('write');
  try { await tx.executeMultiple(sql[n - 1] + suffix); await tx.commit(); }
  catch (e) { await tx.rollback(); throw e; }
  finally { tx.close(); }
}
async function through(c, n) { for (let i = 1; i <= n; i++) await apply(c, i); }
async function snapshot(c) {
  const schema = await rows(c, "SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name");
  const data = {};
  for (const { name } of schema.filter(x => x.type === 'table')) data[name] = await rows(c, `SELECT * FROM "${name}" ORDER BY rowid`);
  return { schema, data };
}
async function instrument(c) {
  await c.execute({ sql: `INSERT INTO instruments(id,name,kind,quote_currency,price_unit,active,version,created_at,updated_at) VALUES (?,'Synthetic B2.1','etf','EUR','currency_unit',1,1,?,?)`, args: [iid, at, at] });
}
async function opening(c) {
  const p = { id: oid, revision: 1, effective_at: at, recorded_at: at, positions: [], correction_reason: null, cash: { amount: '123.450000000001', currency: 'EUR' } };
  await c.execute({ sql: 'INSERT INTO opening_revisions VALUES (1,?,?,?,NULL,?)', args: [oid, at, at, JSON.stringify(p)] });
}
async function journal(c, id = pid) {
  await c.execute({ sql: "INSERT INTO transaction_journals VALUES (?,'real','synthetic-owner',?,1,0)", args: [id, oid] });
}
async function event(c, id = pid) {
  await c.execute({ sql: 'INSERT INTO transaction_events(id,portfolio_id,sequence,event_json,balances_json) VALUES (?,?,1,?,?)', args: ['synthetic-event', id, JSON.stringify({ id: 'synthetic-event', portfolio_id: id, sequence: 1, actor: 'synthetic-owner' }), JSON.stringify({ portfolio_id: id, version: 1, kind: 'real', opening_id: oid, opening_revision: 1 })] });
}

test('nine ordered migrations on fresh libSQL; index/FK/schema and integrity', async t => {
  const c = await fixture(t);
  console.log('Engine', await rows(c, 'SELECT sqlite_version() AS sqlite_version'), 'Node', process.version);
  const tables = [['instruments'], ['instrument_create_outcomes'], ['opening_revisions','opening_positions','opening_outcomes'], ['quotation_observations','quotation_batch_outcomes'], ['transaction_journals','transaction_events','transaction_outcomes'], ['financial_approvals'], ['portfolio_operational_openings'], ['portfolios'], []];
  for (let n = 1; n <= 9; n++) {
    await apply(c, n);
    for (const table of tables[n - 1]) assert.equal((await rows(c, `SELECT name FROM sqlite_schema WHERE type='table' AND name='${table}'`)).length, 1);
    assert.deepEqual(await rows(c, 'PRAGMA foreign_key_check'), []);
    console.log('Migration PASS', files[n - 1]);
  }
  assert.deepEqual((await rows(c, "SELECT name FROM sqlite_schema WHERE type='index' AND sql IS NOT NULL ORDER BY name")).map(r => r.name), ['instrument_create_outcomes_instrument_id','instruments_active_id','opening_positions_instrument','portfolios_owner_id','quotation_collection_history','quotation_market_history']);
  assert.equal((await rows(c, "PRAGMA foreign_key_list('instrument_create_outcomes')"))[0].on_delete, 'RESTRICT');
  assert.equal((await rows(c, "PRAGMA foreign_key_list('transaction_events')")).length, 4);
  assert.deepEqual(await rows(c, 'PRAGMA integrity_check'), [{ integrity_check: 'ok' }]);
});

test('populated upgrade preserves exact rows; four initial triggers and concrete FK cause', async t => {
  const c = await fixture(t); await apply(c, 1); await instrument(c); await apply(c, 2);
  await c.execute({ sql: "INSERT INTO instrument_create_outcomes VALUES ('synthetic-owner','createInstrument','synthetic-key',1,'{}',?,?,?)", args: [iid, JSON.stringify({ id: iid, version: 1, created_at: at, updated_at: at }), at] });
  await assert.rejects(c.execute(`UPDATE instruments SET kind='stock',version=2`), /instrument_identity_immutable/);
  await assert.rejects(c.execute('UPDATE instruments SET version=3'), /instrument_version_step/);
  await assert.rejects(c.execute("UPDATE instrument_create_outcomes SET canonical_input='{}'"), /instrument_outcome_immutable/);
  await assert.rejects(c.execute('DELETE FROM instrument_create_outcomes'), /instrument_outcome_immutable/);
  await assert.rejects(c.execute('DELETE FROM instruments'), /FOREIGN KEY constraint failed/);
  await assert.rejects(c.execute("UPDATE instruments SET name=' padded ',version=2"), /CHECK constraint failed/);
  await assert.rejects(c.execute({ sql: "INSERT INTO instruments SELECT id,name,kind,isin,quote_currency,price_unit,exchange_mic,provider_symbol,active,version,created_at,updated_at FROM instruments", args: [] }), /UNIQUE constraint failed/);
  for (let n = 3; n <= 9; n++) {
    const before = (await snapshot(c)).data;
    await apply(c, n);
    for (const [table, content] of Object.entries(before)) assert.deepEqual(await rows(c, `SELECT * FROM "${table}" ORDER BY rowid`), content);
    if (n === 3) await opening(c);
    if (n === 7) { await journal(c); await event(c); }
    if (n === 8) assert.equal((await rows(c, 'SELECT opening_source FROM portfolios'))[0].opening_source, 'historical');
  }
  assert.equal((await rows(c, 'SELECT payload_json FROM opening_revisions'))[0].payload_json.includes('123.450000000001'), true);
  await assert.rejects(c.execute('DELETE FROM portfolios'), /immutable_portfolio_identity/);
  await assert.rejects(c.execute("UPDATE portfolios SET owner_subject='other'"), /immutable_portfolio_identity/);
  await c.execute("UPDATE portfolios SET status='archived',version=2");
  await assert.rejects(c.execute({ sql: 'INSERT INTO transaction_events(id,portfolio_id,sequence,event_json,balances_json) VALUES (?,?,2,?,?)', args: ['blocked', pid, JSON.stringify({ id: 'blocked', portfolio_id: pid, sequence: 2, actor: 'synthetic-owner' }), JSON.stringify({ portfolio_id: pid, version: 2, kind: 'real', opening_id: oid, opening_revision: 1 })] }), /portfolio_write_denied/);
  assert.equal((await rows(c, 'SELECT version FROM transaction_journals'))[0].version, 1);
  assert.deepEqual(await rows(c, 'PRAGMA foreign_key_check'), []);
});

test('0007 rejects a genuinely populated journal and rolls back schema/data', async t => {
  const c = await fixture(t); await through(c, 6); await opening(c); await journal(c); await event(c);
  const before = await snapshot(c);
  await assert.rejects(apply(c, 7), /CHECK constraint failed/);
  assert.deepEqual(await snapshot(c), before);
});

test('0008 rejects unresolved legacy anchor and restores all prior schema/data', async t => {
  const c = await fixture(t); await through(c, 7);
  // Deliberately corrupt synthetic legacy input; normal anchor trigger forbids it.
  await c.execute('DROP TRIGGER transaction_journal_anchor');
  await c.execute({ sql: "INSERT INTO transaction_journals VALUES (?,'real','synthetic-owner',?,1,0)", args: [pid, oid] });
  const before = await snapshot(c);
  await assert.rejects(apply(c, 8), /CHECK constraint failed/);
  assert.deepEqual(await snapshot(c), before);
});

test('each migration transaction rolls back late injected failure, including trigger replacement', async t => {
  const c = await fixture(t);
  for (let n = 1; n <= 9; n++) {
    const before = await snapshot(c);
    await assert.rejects(apply(c, n, '\nINSERT INTO b21_missing_table VALUES (1);'), /no such table/);
    assert.deepEqual(await snapshot(c), before);
    await apply(c, n);
  }
});

test('constraints on quotations, opening, receipts and approvals reject invalid synthetic rows', async t => {
  const c = await fixture(t); await through(c, 9); await instrument(c); await opening(c);
  await assert.rejects(c.execute({ sql: "INSERT INTO instrument_create_outcomes VALUES ('owner','createInstrument','badjson',1,'not-json',?,'{}',?)", args: [iid, at] }), /CHECK constraint failed/);
  await assert.rejects(c.execute("INSERT INTO opening_outcomes VALUES ('owner','key','{}',999)"), /FOREIGN KEY constraint failed/);
  await assert.rejects(c.execute("INSERT INTO quotation_observations VALUES ('q','missing','synthetic','invalid','unadjusted','2026',NULL,'unavailable',NULL,'{}','{}')"), /CHECK constraint failed/);
  await assert.rejects(c.execute("INSERT INTO quotation_batch_outcomes VALUES ('owner','key','{}','invalid-json')"), /CHECK constraint failed/);
  await assert.rejects(c.execute("INSERT INTO transaction_outcomes VALUES ('missing','owner','key','{}',1)"), /FOREIGN KEY constraint failed/);
  await assert.rejects(c.execute("INSERT INTO financial_approvals(id,subject,digest,prepared_at,expires_at,proposal_json,summary_json) VALUES ('approval','owner','short','2026-01','2026-02','{}','{}')"), /CHECK constraint failed/);
  await assert.rejects(c.execute('UPDATE opening_revisions SET recorded_at=recorded_at'), /immutable_opening_revision/);
  await assert.rejects(c.execute('DELETE FROM opening_revisions'), /immutable_opening_revision/);
  assert.deepEqual(await rows(c, 'PRAGMA foreign_key_check'), []);
});

test('0008 adopts operational reference and rejects mismatched legacy identity atomically', async t => {
  const c = await fixture(t); await through(c, 7); await opening(c);
  const operationalId = '40000000-0000-4000-8000-000000000001';
  const reference = { portfolio_id: pid, owner_subject: 'synthetic-owner', historical_opening_id: oid, historical_opening_revision: 1,
    opening: { id: operationalId, revision: 1, effective_at: '2026-12-02T12:00:00.000Z', recorded_at: at, positions: [], cash: { amount: '123.450000000001', currency: 'EUR' } } };
  await c.execute({ sql: 'INSERT INTO portfolio_operational_openings VALUES (?,?,?,?,?,?)', args: [pid, operationalId, 'synthetic-owner', oid, 1, JSON.stringify(reference)] });
  await assert.rejects(c.execute('DELETE FROM portfolio_operational_openings'), /immutable_operational_opening/);
  await assert.rejects(c.execute('UPDATE portfolio_operational_openings SET owner_subject=owner_subject'), /immutable_operational_opening/);
  // Model inconsistent legacy input without relaxing production SQL.
  const anchor = (await rows(c, "SELECT sql FROM sqlite_schema WHERE name='transaction_journal_anchor'"))[0].sql;
  await c.execute('DROP TRIGGER transaction_journal_anchor');
  await journal(c);
  await c.execute(anchor);
  const before = await snapshot(c);
  await assert.rejects(apply(c, 8), /portfolio_anchor_mismatch/);
  assert.deepEqual(await snapshot(c), before);
  // Remove only test-owned synthetic bad journal, then restore its immutable guard.
  const guard = (await rows(c, "SELECT sql FROM sqlite_schema WHERE name='transaction_journal_no_delete'"))[0].sql;
  await c.execute('DROP TRIGGER transaction_journal_no_delete');
  await c.execute('DELETE FROM transaction_journals');
  await c.execute(guard);
  await apply(c, 8);
  assert.deepEqual(await rows(c, 'SELECT id,opening_source,opening_id FROM portfolios'), [{ id: pid, opening_source: 'operational', opening_id: operationalId }]);
  await apply(c, 9);
  assert.equal((await rows(c, 'SELECT reference_json FROM portfolio_operational_openings'))[0].reference_json, JSON.stringify(reference));
});
