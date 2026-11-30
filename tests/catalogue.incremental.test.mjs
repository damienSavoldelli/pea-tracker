import { afterEach, describe, expect, it } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { prepareCatalogueAddition } from '../scripts/catalogue-preparation';

// SQLite in memory only: no D1 binding, workerd, credential, filesystem DB or network.
const input = (suffix = '1', isin = 'FR0000120271') => ({
  instrument_id: `00000000-0000-4000-8000-${suffix.padStart(12, '0')}`,
  instrument: { name: "Synthetic operator's stock", kind: 'stock', isin, quote_currency: 'EUR',
    price_unit: 'currency_unit', exchange_mic: 'XPAR', provider_symbol: `SYNTHETIC${suffix}.PA`, active: true },
  mapping: { instrument_id: `00000000-0000-4000-8000-${suffix.padStart(12, '0')}`, symbol: `SYNTHETIC${suffix}.PA`,
    currency: 'EUR', price_unit: 'currency_unit', reported_currency: 'EUR', exchange: 'PAR', timezone: 'Europe/Paris', quote_type: 'EQUITY' },
  created_at: '2026-11-14T00:00:00.000Z', idempotency_key: `synthetic-addition-${suffix}`,
});
let db;
afterEach(() => db?.close());
function database() {
  db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=ON');
  for (const migration of ['0001_instruments.sql', '0002_instrument_create_outcomes.sql'])
    db.exec(readFileSync(new URL(`../migrations/${migration}`, import.meta.url), 'utf8'));
  return db;
}
function apply(sql) {
  db.exec('BEGIN');
  try { db.exec(sql); db.exec('COMMIT'); }
  catch (error) { db.exec('ROLLBACK'); throw error; }
}
const snapshot = () => ({
  instruments: db.prepare('SELECT * FROM instruments ORDER BY id').all(),
  outcomes: db.prepare('SELECT * FROM instrument_create_outcomes ORDER BY instrument_id').all(),
});
describe('incremental supervised catalogue import', () => {
  it('adds to a populated catalogue and replays without modifying any original row or receipt', async () => {
    database();
    apply((await prepareCatalogueAddition(input())).sql);
    const original = snapshot();
    const addition = await prepareCatalogueAddition(input('2', 'FR0000120578'));
    expect(addition.sql).not.toMatch(/\b(?:UPDATE|DELETE|DROP|CREATE|ALTER)\b/);
    apply(addition.sql);
    apply(addition.sql);
    const result = snapshot();
    expect(result.instruments).toHaveLength(2); expect(result.outcomes).toHaveLength(2);
    expect(result.instruments[0]).toEqual(original.instruments[0]);
    expect(result.outcomes[0]).toEqual(original.outcomes[0]);
  });
  it('registers verified identity without mapping or quotation configuration', async () => {
    database(); const { mapping, ...metadata } = input();
    metadata.instrument.provider_symbol = null;
    const prepared = await prepareCatalogueAddition(metadata);
    expect(prepared.mapping).toEqual([]); expect(prepared.grants).toEqual([]);
    apply(prepared.sql); expect(snapshot().instruments).toHaveLength(1);
  });
  it('replays the immutable original after mutable metadata has changed', async () => {
    database(); const prepared = await prepareCatalogueAddition(input()); apply(prepared.sql);
    db.exec("UPDATE instruments SET name='Synthetic renamed',active=0,version=2,updated_at='2026-11-15T00:00:00.000Z'");
    const before = snapshot(); apply(prepared.sql); expect(snapshot()).toEqual(before);
  });
  it.each(['changed-input', 'changed-id', 'duplicate-isin', 'duplicate-id'])('rejects %s without changing a populated catalogue', async mode => {
    database(); const first = input(); apply((await prepareCatalogueAddition(first)).sql); const before = snapshot();
    let next = structuredClone(first);
    if (mode === 'changed-input') next.instrument.name = 'Synthetic conflicting intent';
    if (mode === 'changed-id') { next.instrument_id = input('2').instrument_id; next.mapping.instrument_id = next.instrument_id; }
    if (mode === 'duplicate-isin') next = input('2');
    if (mode === 'duplicate-id') next.idempotency_key = 'synthetic-different-key';
    const prepared = await prepareCatalogueAddition(next);
    expect(() => apply(prepared.sql)).toThrow(); expect(snapshot()).toEqual(before);
  });
  it('refuses a receipt inconsistent with its canonical input before any addition', async () => {
    database(); const first = input(); const prepared = await prepareCatalogueAddition(first); apply(prepared.sql);
    // Simulate already-corrupt storage, outside the production immutable-receipt contract.
    db.exec('DROP TRIGGER instrument_create_outcomes_no_update');
    db.prepare('UPDATE instrument_create_outcomes SET canonical_input=?').run('{}');
    const before = snapshot(); expect(() => apply(prepared.sql)).toThrow(); expect(snapshot()).toEqual(before);
  });
  it('rolls back an instrument insert if persisting its receipt fails', async () => {
    database(); apply((await prepareCatalogueAddition(input())).sql); const before = snapshot();
    db.exec("CREATE TRIGGER synthetic_failure BEFORE INSERT ON instrument_create_outcomes BEGIN SELECT RAISE(ABORT,'synthetic_failure'); END");
    const prepared = await prepareCatalogueAddition(input('2', 'FR0000120578'));
    expect(() => apply(prepared.sql)).toThrow(); expect(snapshot()).toEqual(before);
  });
});
