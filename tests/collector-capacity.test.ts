import { expect, it } from 'vitest';
import { InstrumentService } from '../src/application/instruments';
import { MemoryInstrumentRepository } from '../src/adapters/memory/instruments';
import { MemoryQuotationRepository } from '../src/adapters/memory/quotations';
import { QuotationService } from '../src/application/quotations';
import { quotationRoutes } from '../src/adapters/rest/quotations';
import { createAccessCollectorWorker } from '../src/entrypoints/access-collector';
import { serviceConfig } from './helpers/access-service-fixtures';

const ids = (count: number) => Array.from({ length: count }, (_, index) => `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`);
for (const count of [21, 24, 50]) it(`accepts ${count} synthetic observations through the existing REST backend with disjoint groups of 20`, async () => {
  const instruments = new MemoryInstrumentRepository();
  const selected = ids(count); let index = 0;
  const at = '2026-11-30T12:00:00.000Z';
  const catalogue = new InstrumentService(instruments, () => at, () => selected[index++]!);
  for (const id of selected) await catalogue.create({ subject: 'synthetic-operator', permissions: ['instruments:admin'] }, {
    name: 'Synthetic capacity stock', kind: 'stock', quote_currency: 'EUR', price_unit: 'currency_unit',
  }, id);
  const machine = { subject: 'synthetic-machine', permissions: ['quotes:ingest'] as const };
  const grants = Array.from({ length: Math.ceil(count / 20) }, (_, group) => ({ subject: machine.subject, provider: 'yahoo', instrument_ids: selected.slice(group * 20, (group + 1) * 20) }));
  const repository = new MemoryQuotationRepository();
  const service = new QuotationService(repository, instruments, grants, () => at);
  const app = quotationRoutes({ service, ingestionOnly: true, authenticate: () => machine });
  const observations = selected.map(instrument_id => ({ instrument_id, provider: 'yahoo', price_kind: 'last_trade', adjustment: 'unadjusted',
    fetched_at: at, outcome: 'success', price: '12.34', currency: 'EUR', price_unit: 'currency_unit', market_timestamp: at,
    session_date: '2026-11-30', provider_delay_seconds: null, error_code: null, provenance: { source: 'Synthetic capacity evidence', reference: null } }));
  const body = JSON.stringify({ observations });
  const send = (data = body, key = 'synthetic-capacity') => app.request('/quotation-batches', { method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key }, body: data });
  const response = await send(); expect(response.status).toBe(201);
  const first = await response.json() as { accepted: number; data: unknown[] }; expect(first.accepted).toBe(count);
  expect(await (await send()).json()).toEqual(first);
  const forbidden = await send(JSON.stringify({ observations: [{ ...observations[0], provider: 'unapproved' }] }), 'synthetic-forbidden');
  expect(forbidden.status).toBe(403);
  expect((await send(JSON.stringify({ observations: [...observations, ...observations] }), 'synthetic-duplicate')).status).toBe(422);
  // The actual active collector schema accepts 20+N groups, without opening any D1 binding.
  const fakeDb = { prepare: () => { throw new Error('No database access in capacity configuration test'); } } as unknown as D1Database;
  const configuration = { INSTRUMENTS_DB: fakeDb, ACCESS_TEAM_DOMAIN: serviceConfig.issuer,
    ACCESS_INGESTION_AUD: serviceConfig.audience, ACCESS_INGESTION_ENABLED: 'false',
    ACCESS_SERVICE_CLIENT_IDS: JSON.stringify(serviceConfig.serviceClientIds),
    COLLECTOR_INGESTION_GRANTS: JSON.stringify(grants.map(({ subject: _subject, ...grant }) => grant)) };
  expect(() => createAccessCollectorWorker(configuration)).not.toThrow();
  expect(() => createAccessCollectorWorker({ ...configuration, COLLECTOR_INGESTION_GRANTS: JSON.stringify([{ provider: 'yahoo', instrument_ids: selected }]) })).toThrow();
});
