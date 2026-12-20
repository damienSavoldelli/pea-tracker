import assert from 'node:assert/strict';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { randomUUID, createHash } from 'node:crypto';

const origin = 'http://127.0.0.1:8793';
const resultsPath = new URL('../../../.wrangler/b23-cloud/results.json', import.meta.url);
const results = { destination: 'pea-tracker-poc', runtime: 'local Workers', stages: [] };
if (process.argv[2] !== 'migrate') Object.assign(results, JSON.parse(await readFile(resultsPath, 'utf8')));
delete results.failed;
async function save() { await writeFile(resultsPath, JSON.stringify(results, null, 2)); }
async function call(route, body = {}) {
  const response = await fetch(origin + route, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(25000) });
  return response.json();
}
async function ok(route, body) {
  const value = await call(route, body);
  assert.equal(value.ok, true, `${route}: ${value.code ?? 'unexpected result'}`);
  return value;
}
async function passed(name, evidence = {}) {
  results.stages.push({ name, ...evidence }); await save(); console.log('PASS', name);
}
const now = '2026-11-21T12:00:00.000Z';
const owner = 'synthetic-b23-cloud';
const provenance = { source: 'Synthetic B2.3 Cloud', reference: 'qualification' };
const input = { type: 'deposit', currency: 'EUR', amount: '10.01', effective_at: now, provenance };
async function fixture() {
  const metadata = { name: 'Synthetic B2.3 Cloud', kind: 'etf', isin: null, quote_currency: 'EUR', price_unit: 'currency_unit', exchange_mic: null, provider_symbol: null, active: true };
  const instrument = { ...metadata, id: randomUUID(), version: 1, created_at: now, updated_at: now };
  const opening = { id: randomUUID(), revision: 1, recorded_at: now, effective_at: '2026-11-20T12:00:00.000Z',
    positions: [], cash: { currency: 'EUR', amount: '100' }, correction_reason: null, provenance };
  const portfolio = { id: randomUUID(), owner_subject: owner, name: 'Synthetic B2.3 Cloud', kind: 'real', status: 'active', version: 1,
    opening: { source: 'independent', id: opening.id, revision: 1 }, created_at: now, updated_at: now };
  await ok('/seed', { instrument, instrumentReplay: { subject: owner, key: randomUUID(), canonicalInput: JSON.stringify(metadata) }, portfolio, opening });
  return { instrument, opening, portfolio, binding: { portfolio_id: portfolio.id, kind: 'real', owner_subject: owner, opening_id: opening.id, opening_revision: 1 }, input };
}
async function event(f) { return (await ok('/outcome', f)).outcome; }
const replay = (key = randomUUID(), canonical_input = key) => ({ subject: owner, key, canonical_input });
function append(f, outcome, receipt) { return { portfolioId: f.portfolio.id, expected: outcome.event.sequence - 1, outcome, replay: receipt }; }
async function counts(f) {
  return (await ok('/sql', { sql: `SELECT
    (SELECT count(*) FROM transaction_journals WHERE portfolio_id=?) journals,
    (SELECT count(*) FROM transaction_events WHERE portfolio_id=?) events,
    (SELECT count(*) FROM transaction_outcomes WHERE portfolio_id=?) receipts,
    (SELECT coalesce(max(version),0) FROM transaction_journals WHERE portfolio_id=?) version`, args: Array(4).fill(f.portfolio.id) })).rows[0];
}
async function prepared(f) {
  const { prepared } = await ok('/prepare', f);
  const command = { operation_id: prepared.operation_id, digest: prepared.proposal.digest };
  await ok('/approve', { ...f, command });
  return { ...f, command };
}
async function discardResponse(route, body) {
  const controller = new AbortController();
  const response = await fetch(origin + route, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: controller.signal });
  const reader = response.body.getReader();
  const first = await reader.read();
  assert.equal(new TextDecoder().decode(first.value), '{"ok":true,"outcome":');
  controller.abort();
  await assert.rejects(() => reader.read(), error => error.name === 'AbortError');
  await reader.cancel().catch(() => {});
}

try {
  const preflight = await ok('/preflight');
  results.sqlite = preflight.sqlite;
  results.originalFingerprint = preflight.fingerprint;
  assert.equal(preflight.foreign_keys, 1);
  if (process.argv[2] === 'migrate') {
    assert.ok(preflight.objects.every(object => object.name.startsWith('poc_')), 'Isolation unavailable');
    const root = new URL('../../../migrations/', import.meta.url);
    const migrations = [];
    for (const name of (await readdir(root)).filter(name => /^000[1-9]_.*\.sql$/.test(name)).sort()) {
      const sql = await readFile(new URL(name, root), 'utf8');
      migrations.push({ name, sql, sha256: createHash('sha256').update(sql).digest('hex') });
    }
    assert.equal(migrations.length, 9);
    const names = migrations.flatMap(m => [...m.sql.matchAll(/CREATE\s+(?:TABLE|INDEX|TRIGGER)\s+(\w+)/gi)].map(match => match[1]));
    const value = await ok('/migrate', { migrations, names });
    assert.equal(value.completed.length, 9); assert.equal(value.existing_preserved, true);
    await passed('nine unchanged Cloud migrations via Worker', { completed: value.completed, hashes: migrations.map(({ name, sha256 }) => ({ name, sha256 })), sqlite: preflight.sqlite });
  } else {
    const prior = JSON.parse(await readFile(resultsPath, 'utf8'));
    assert.equal(preflight.fingerprint, prior.originalFingerprint);
    results.stages = prior.stages;
    if (!results.stages.some(stage => stage.name === 'real concurrent identical receipt and changed intent')) {
    const f = await fixture();
    const original = await event(f), receipt = replay();
    const duplicate = await event(f);
    const races = await Promise.all([original, duplicate].map(outcome => call('/append', append(f, outcome, receipt))));
    assert.ok(races.every(r => r.ok)); assert.deepEqual(races[0].outcome, races[1].outcome);
    assert.equal(races[0].outcome.balances.cash.amount, '110.01');
    const conflict = await call('/append', append(f, duplicate, { ...receipt, canonical_input: 'changed' }));
    assert.equal(conflict.code, 'idempotency_conflict');
    assert.deepEqual(await counts(f), { journals: 1, events: 1, receipts: 1, version: 1 });
    await passed('real concurrent identical receipt and changed intent', { contenders: 2 });
    }

    if (!results.stages.some(stage => stage.name === 'real concurrent journal CAS')) {
    const c = await fixture(), a = await event(c), b = await event(c);
    const cas = await Promise.all([a, b].map(outcome => call('/append', append(c, outcome, replay()))));
    assert.equal(cas.filter(r => r.ok).length, 1); assert.equal(cas.find(r => !r.ok).code, 'version_mismatch');
    assert.deepEqual(await counts(c), { journals: 1, events: 1, receipts: 1, version: 1 });
    await passed('real concurrent journal CAS');
    }

    if (!results.stages.some(stage => stage.name === 'late receipt failure rolls back journal event and version')) {
    const r = await fixture(), pending = await event(r);
    const late = await call('/append', append(r, pending, replay('')));
    assert.equal(late.ok, false);
    assert.deepEqual(await counts(r), { journals: 0, events: 0, receipts: 0, version: 0 });
    await ok('/append', append(r, pending, replay()));
    await passed('late receipt failure rolls back journal event and version');
    }

    if (!results.stages.some(stage => stage.name === 'real held writer contention and fresh-request recovery')) {
    const h = await fixture(), heldOutcome = await event(h), heldReplay = replay();
    const hold = await fetch(origin + '/hold', { method: 'POST', body: '{}' });
    const reader = hold.body.getReader();
    const firstChunk = new TextDecoder().decode((await reader.read()).value);
    assert.match(firstChunk, /held/); assert.ok(!firstChunk.includes('released'), 'Hold stream buffered until release');
    const started = Date.now();
    const contender = await call('/append', append(h, heldOutcome, heldReplay));
    const elapsed = Date.now() - started;
    let tail = '';
    for (;;) { const next = await reader.read(); if (next.done) break; tail += new TextDecoder().decode(next.value); }
    assert.match(tail, /released/);
    if (!contender.ok) assert.match(contender.code, /storage_failure|SQLITE_BUSY|SQLITE_BUSY_TIMEOUT/);
    const recovered = await ok('/append', append(h, heldOutcome, heldReplay));
    assert.deepEqual(recovered.outcome, heldOutcome);
    assert.deepEqual((await ok('/append', append(h, await event(h), heldReplay))).outcome, heldOutcome);
    assert.deepEqual(await counts(h), { journals: 1, events: 1, receipts: 1, version: 1 });
    await passed('real held writer contention and fresh-request recovery', { held_ms: 1800, contender_elapsed_ms: elapsed, contender_ok: contender.ok, contender_code: contender.code ?? null });
    }

    if (!results.stages.some(stage => stage.name === 'actual interrupted HTTP response after commit and durable replay')) {
    const l = await fixture(), lost = await event(l), lostKey = replay();
    await discardResponse('/append-loss', append(l, lost, lostKey));
    assert.deepEqual((await ok('/replay', { portfolioId: l.portfolio.id, replay: lostKey })).outcome, lost);
    assert.deepEqual((await ok('/append', append(l, await event(l), lostKey))).outcome, lost);
    assert.deepEqual(await counts(l), { journals: 1, events: 1, receipts: 1, version: 1 });
    await passed('actual interrupted HTTP response after commit and durable replay');
    }

    if (!results.stages.some(stage => stage.name === 'real concurrent financial confirmation single durable event')) {
    const ap = await prepared(await fixture());
    const confirms = await Promise.all([call('/confirm', ap), call('/confirm', ap)]);
    assert.ok(confirms.some(r => r.ok));
    for (const failed of confirms.filter(r => !r.ok)) assert.match(failed.code, /version_mismatch|financial_confirmation_consumed/);
    const confirmed = await ok('/confirm', ap);
    assert.deepEqual(await counts(ap), { journals: 1, events: 1, receipts: 1, version: 1 });
    const consumption = await Promise.all([call('/consume', { id: ap.command.operation_id, digest: ap.command.digest }), call('/consume', { id: ap.command.operation_id, digest: ap.command.digest })]);
    assert.ok(consumption.every(r => r.ok && !r.consumed));
    assert.equal(confirmed.outcome.balances.cash.amount, '110.01');
    await passed('real concurrent financial confirmation single durable event');
    }

    if (!results.stages.some(stage => stage.name === 'real concurrent approval consumption without receipt stays closed')) {
    const u = await prepared(await fixture());
    const consumes = await Promise.all([call('/consume', { id: u.command.operation_id, digest: u.command.digest }), call('/consume', { id: u.command.operation_id, digest: u.command.digest })]);
    assert.equal(consumes.filter(r => r.consumed).length, 1);
    assert.equal((await call('/confirm', u)).code, 'financial_confirmation_consumed');
    assert.deepEqual(await counts(u), { journals: 0, events: 0, receipts: 0, version: 0 });
    await passed('real concurrent approval consumption without receipt stays closed');
    }

    for (const fault of ['before', 'after']) {
      if (results.stages.some(stage => stage.name === `financial ${fault}-submission/commit uncertainty through Cloud storage`)) continue;
      const p = await prepared(await fixture());
      assert.equal((await call('/confirm', { ...p, fault })).ok, false);
      const retry = await call('/confirm', p);
      if (fault === 'before') { assert.equal(retry.code, 'financial_confirmation_consumed'); assert.equal((await counts(p)).events, 0); }
      else { assert.equal(retry.ok, true); assert.equal(retry.outcome.balances.cash.amount, '110.01'); assert.equal((await counts(p)).events, 1); }
      await passed(`financial ${fault}-submission/commit uncertainty through Cloud storage`);
    }
    if (!results.stages.some(stage => stage.name === 'actual financial response loss returns consumed original receipt')) {
    const fl = await prepared(await fixture());
    await discardResponse('/confirm-loss', fl);
    const financialRecovered = await ok('/confirm', fl);
    assert.equal(financialRecovered.outcome.balances.cash.amount, '110.01');
    assert.deepEqual(await counts(fl), { journals: 1, events: 1, receipts: 1, version: 1 });
    await passed('actual financial response loss returns consumed original receipt');
    }

    if (!results.stages.some(stage => stage.name === 'archive versus append and denial of subsequent financial writes')) {
      const f = await fixture(), outcome = await event(f);
      const race = await Promise.all([call('/archive', { portfolioId: f.portfolio.id, expected: 1 }), call('/append', append(f, outcome, replay()))]);
      assert.equal(race[0].ok, true);
      if (!race[1].ok) assert.equal(race[1].code, 'portfolio_write_denied');
      const next = race[1].ok ? (await ok('/outcome', { ...f, balances: outcome.balances, events: [outcome.event] })).outcome : outcome;
      const before = await counts(f);
      assert.equal((await call('/append', append(f, next, replay()))).code, 'portfolio_write_denied');
      assert.deepEqual(await counts(f), before);
      await passed('archive versus append and denial of subsequent financial writes');
    }
    if (!results.stages.some(stage => stage.name === 'catalogue and opening concurrent CAS on Cloud')) {
      const f = await fixture();
      const cas = await Promise.all([call('/instrument-cas', { id: f.instrument.id }), call('/instrument-cas', { id: f.instrument.id })]);
      assert.equal(cas.filter(r => r.ok).length, 1); assert.equal(cas.find(r => !r.ok).code, 'version_mismatch');
      const opening = { ...f.opening, positions: [{ instrument_id: f.instrument.id, quantity: '0.000000000001', declared_pru: '3.12', currency: 'EUR', provenance }] };
      const openings = await Promise.all([0, 1].map(() => call('/opening-cas', { opening: { ...opening, id: randomUUID() }, replay: { subject: owner, key: randomUUID(), canonicalInput: 'synthetic-opening-cas' } })));
      assert.equal(openings.filter(r => r.ok).length, 1); assert.equal(openings.find(r => !r.ok).code, 'version_mismatch');
      const rows = await ok('/sql', { sql: 'SELECT (SELECT count(*) FROM opening_revisions) revisions,(SELECT count(*) FROM opening_positions) positions,(SELECT count(*) FROM opening_outcomes) receipts' });
      assert.deepEqual(rows.rows[0], { revisions: 1, positions: 1, receipts: 1 });
      await passed('catalogue and opening concurrent CAS on Cloud');
    }
    if (!results.stages.some(stage => stage.name === 'read snapshot coherent during concurrent quotation batch')) {
      const f = await fixture();
      const selector = { instrument_id: f.instrument.id, provider: 'synthetic', price_kind: 'last_trade', adjustment: 'unadjusted' };
      const quote = { ...selector, id: randomUUID(), recorded_at: now, outcome: 'success', price: '123.45', source_price: '123.4500', value_origin: 'provider_declared',
        currency: 'EUR', price_unit: 'currency_unit', market_timestamp: '2026-11-21T10:00:00.000Z', fetched_at: '2026-11-21T10:01:00.000Z',
        session_date: '2026-11-21', provider_delay_seconds: 900, error_code: null, provenance };
      const newer = { ...quote, id: randomUUID(), market_timestamp: '2026-11-21T10:02:00.000Z', fetched_at: '2026-11-21T10:03:00.000Z' };
      const attempt = { ...quote, id: randomUUID(), outcome: 'unavailable', price: null, source_price: null, currency: null, price_unit: null,
        market_timestamp: null, session_date: null, provider_delay_seconds: null, error_code: 'provider_unavailable', fetched_at: '2026-11-21T10:04:00.000Z' };
      await ok('/quotes', { records: [quote], replay: { subject: owner, key: randomUUID(), canonicalInput: 'initial' } });
      const race = await Promise.all([ok('/snapshot', { selector }), ok('/quotes', { records: [newer, attempt], replay: { subject: owner, key: randomUUID(), canonicalInput: 'next' } })]);
      const ids = s => [s.quote.id, s.lastAttempt.id, s.lastSuccess.id];
      assert.ok([[quote.id, quote.id, quote.id], [newer.id, attempt.id, newer.id]].some(expected => JSON.stringify(ids(race[0].snapshot)) === JSON.stringify(expected)));
      assert.deepEqual(ids((await ok('/snapshot', { selector })).snapshot), [newer.id, attempt.id, newer.id]);
      await passed('read snapshot coherent during concurrent quotation batch');
    }
    if (!results.stages.some(stage => stage.name === 'real concurrent approval transition has one winner')) {
      const f = await fixture();
      const { prepared } = await ok('/prepare', f);
      const p = { ...f, command: { operation_id: prepared.operation_id, digest: prepared.proposal.digest } };
      await ok('/approval-page', p);
      const approvals = await Promise.all([call('/approval-cas', p), call('/approval-cas', p)]);
      assert.equal(approvals.filter(r => r.approved).length, 1);
      assert.deepEqual(await counts(f), { journals: 0, events: 0, receipts: 0, version: 0 });
      await passed('real concurrent approval transition has one winner');
    }
  }
  const final = await ok('/finish');
  assert.equal(final.fingerprint, results.originalFingerprint);
  assert.deepEqual(final.foreign_keys, []);
  assert.equal(final.integrity[0].integrity_check, 'ok');
  results.existing_preserved = true; results.foreign_keys = 'ok'; results.integrity = 'ok';
  await save(); console.log('PASS existing PoC preserved, FK and integrity');
} catch (error) {
  results.failed = error.message; await save(); console.log('STOP', error.message); process.exitCode = 1;
}
