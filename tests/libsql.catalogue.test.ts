import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openLibsql } from './helpers/libsql.mjs';
import { LibsqlInstrumentRepository } from '../src/adapters/libsql/instruments';
import { LibsqlPortfolioRepository } from '../src/adapters/libsql/portfolio';
import { LibsqlQuotationRepository } from '../src/adapters/libsql/quotations';
import { createInstrumentSchema, type Instrument } from '../src/domain/instruments';
import { openingStateSchema, type OpeningState } from '../src/domain/portfolio';
import type { QuotationRecord } from '../src/domain/quotations';
import { syntheticInput, syntheticIsin } from './helpers/instruments';
import { firstId, secondId, openingInput } from './helpers/portfolio';
import { observation, unavailable, selector } from './helpers/quotations';

const now = '2026-11-10T00:00:00.000Z';
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const replay = (key: string, canonicalInput = key) => ({ subject: 'synthetic-owner', key, canonicalInput });
function instrument(n: number, isin: string | null = null): Instrument {
  return { ...createInstrumentSchema.parse({ ...syntheticInput, isin }), id: id(n), version: 1, created_at: now, updated_at: now };
}
function canonical(record: Instrument) {
  const { id, version, created_at, updated_at, ...metadata } = record;
  return JSON.stringify(createInstrumentSchema.parse(metadata));
}
function quote(n: number, patch: Partial<QuotationRecord> = {}): QuotationRecord {
  return { ...observation(), id: id(n), recorded_at: now, source_price: '9007199254740993.1200', value_origin: 'provider_declared', ...patch };
}

describe('libSQL catalogue repositories on migrated synthetic local database', () => {
  let local: Awaited<ReturnType<typeof openLibsql>>;
  let instruments: LibsqlInstrumentRepository;
  let portfolio: LibsqlPortfolioRepository;
  let quotations: LibsqlQuotationRepository;
  beforeEach(async () => {
    local = await openLibsql();
    instruments = new LibsqlInstrumentRepository(local.client);
    portfolio = new LibsqlPortfolioRepository(local.client);
    quotations = new LibsqlQuotationRepository(local.client);
    for (const n of [1, 2]) { const record = instrument(n); await instruments.create(record, replay(String(n), canonical(record))); }
  });
  afterEach(async () => { await local?.close(); });

  it('preserves original instrument replay after CAS; classifies stale/missing/exhausted versions', async () => {
    const original = instrument(1);
    await instruments.update(firstId, 1, { name: 'Synthetic renamed' }, now);
    expect(await instruments.create({ ...original, id: id(3) }, replay('1', canonical(original)))).toEqual(original);
    await expect(instruments.create(original, replay('1', 'changed'))).rejects.toMatchObject({ code: 'idempotency_conflict' });
    await expect(instruments.update(firstId, 1, { active: false }, now)).rejects.toMatchObject({ code: 'version_mismatch' });
    await expect(instruments.update(id(99), 1, { active: false }, now)).rejects.toMatchObject({ code: 'instrument_not_found' });
    // Seed a valid exhausted imported record without bypassing the version-step trigger.
    await local.client.execute({ sql: 'INSERT INTO instruments SELECT ?,name,kind,NULL,quote_currency,price_unit,exchange_mic,provider_symbol,active,?,created_at,updated_at FROM instruments WHERE id = ?', args: [id(98), Number.MAX_SAFE_INTEGER, firstId] });
    await expect(instruments.update(id(98), Number.MAX_SAFE_INTEGER, { active: false }, now)).rejects.toMatchObject({ code: 'version_exhausted' });
  });

  it('maps unique ISIN, binary paging, active filtering and bounded deduplicated lookup', async () => {
    const third = instrument(3, syntheticIsin);
    await instruments.create(third, replay('3', canonical(third)));
    const fourth = instrument(4, syntheticIsin);
    await expect(instruments.create(fourth, replay('4', canonical(fourth)))).rejects.toMatchObject({ code: 'duplicate_isin' });
    expect(await instruments.get(id(4))).toBeNull();
    await instruments.update(secondId, 1, { active: false }, now);
    expect((await instruments.list({ active: true, after: firstId, limit: 10 })).map(r => r.id)).toEqual([id(3)]);
    expect((await instruments.getMany([firstId, firstId, id(99)])).map(r => r.id)).toEqual([firstId]);
    expect(await instruments.getMany([])).toEqual([]);
    await expect(instruments.getMany(Array.from({ length: 51 }, (_, n) => id(n)))).rejects.toThrow('Instrument lookup limit exceeded');
  });

  it('opening preserves decimals, original replay and revision CAS; invalid FK rolls back revision and receipt', async () => {
    const original: OpeningState = openingStateSchema.parse({ ...openingInput(), id: id(10), revision: 1, recorded_at: now });
    await portfolio.append(original, 0, replay('opening'));
    const correction = { ...original, id: id(11), revision: 2, correction_reason: 'Synthetic correction' };
    await portfolio.append(correction, 1, replay('correction'));
    expect(await portfolio.append({ ...original, id: id(12) }, 0, replay('opening'))).toEqual(original);
    expect(await portfolio.get(1)).toEqual(original);
    expect(await portfolio.get()).toEqual(correction);
    await expect(portfolio.append({ ...correction, id: id(13) }, 1, replay('stale'))).rejects.toMatchObject({ code: 'version_mismatch' });
    const invalid = { ...correction, id: id(14), revision: 3, positions: [{ ...original.positions[0]!, instrument_id: id(99) }] };
    await expect(portfolio.append(invalid, 2, replay('invalid'))).rejects.toMatchObject({ code: 'unknown_instrument' });
    expect(await portfolio.get(3)).toBeNull();
    expect((await local.client.execute("SELECT * FROM opening_outcomes WHERE idempotency_key = 'invalid'")).rows).toEqual([]);
    await expect(portfolio.append({ ...correction, id: id(15), revision: 3, effective_at: now }, 2, replay('date'))).rejects.toMatchObject({ code: 'opening_date_immutable' });
    await expect(portfolio.append(original, 0, replay('opening', 'changed'))).rejects.toMatchObject({ code: 'idempotency_conflict' });
  });

  it('quotation original and natural replay preserve decimals; conflict/FK roll back whole batch and receipt', async () => {
    const original = quote(20);
    expect(await quotations.append([original], replay('quotes'))).toEqual([original]);
    expect(await quotations.append([{ ...original, id: id(21) }], replay('quotes'))).toEqual([original]);
    expect(await quotations.append([{ ...original, id: id(22) }], replay('natural'))).toEqual([original]);
    await expect(quotations.append([original], replay('quotes', 'changed'))).rejects.toMatchObject({ code: 'idempotency_conflict' });
    const next = quote(23, { fetched_at: '2026-11-09T10:03:00.000Z' });
    await expect(quotations.append([next, { ...original, id: id(24), price: '1' }], replay('conflict'))).rejects.toMatchObject({ code: 'quotation_observation_conflict' });
    await expect(quotations.append([next, quote(25, { instrument_id: id(99) })], replay('fk'))).rejects.toMatchObject({ code: 'unknown_instrument' });
    expect((await local.client.execute('SELECT id FROM quotation_observations')).rows).toHaveLength(1);
    expect((await local.client.execute("SELECT * FROM quotation_batch_outcomes WHERE idempotency_key IN ('conflict','fk')")).rows).toEqual([]);
    expect((await quotations.snapshot(selector)).quote).toEqual(original);
  });

  it('quotation snapshot separates market order from fetch order; list cursor is exclusive', async () => {
    const newestMarket = quote(30);
    const newestSuccess = quote(31, { fetched_at: '2026-11-09T10:03:00.000Z', market_timestamp: '2026-11-09T09:00:00.000Z' });
    const attempt = quote(32, { ...unavailable({ fetched_at: '2026-11-09T10:04:00.000Z' }), source_price: null });
    await quotations.append([newestMarket, newestSuccess, attempt], replay('ordered'));
    expect(await quotations.snapshot(selector)).toEqual({ quote: newestMarket, lastAttempt: attempt, lastSuccess: newestSuccess });
    const window = { ...selector, from: '2026-11-09T00:00:00.000Z', to: now, after: null, limit: 1 };
    expect(await quotations.list(window)).toEqual([newestSuccess]);
    expect(await quotations.list({ ...window, after: { id: newestSuccess.id, fetched_at: newestSuccess.fetched_at, market_timestamp: newestSuccess.market_timestamp! } })).toEqual([newestMarket]);
  });
});
