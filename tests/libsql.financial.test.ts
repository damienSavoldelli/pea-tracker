import { afterEach, describe, expect, it } from 'vitest';
import type { LibsqlDatabase } from '../src/adapters/libsql/database';
import { openLibsql } from './helpers/libsql.mjs';
import { LibsqlTransactionRepository } from '../src/adapters/libsql/transactions';
import { LibsqlFinancialApprovalRepository } from '../src/adapters/libsql/financial-approvals';
import { LibsqlOperationalOpeningRepository } from '../src/adapters/libsql/operational-opening';
import { LibsqlPortfolioRegistryRepository } from '../src/adapters/libsql/portfolio-registry';
import { PortfolioRegistryService } from '../src/application/portfolio-registry';
import { TransactionService } from '../src/application/transactions';
import { MemoryInstrumentRepository } from '../src/adapters/memory/instruments';
import { operationalOpeningSchema } from '../src/domain/operational-opening';
import { openingStateSchema } from '../src/domain/portfolio';
import { portfolioAdmin, portfolioReader, provenance } from './helpers/portfolio';

const now = '2026-11-21T12:00:00.000Z';
const cleanups: (() => Promise<void>)[] = [];
afterEach(async () => { for (const close of cleanups.splice(0)) await close(); });
async function fixture() {
  const { client, close } = await openLibsql(); cleanups.push(close);
  const instruments = new MemoryInstrumentRepository();
  const registry = new LibsqlPortfolioRegistryRepository(client);
  const service = new PortfolioRegistryService(registry, instruments, () => now);
  const row = await service.create(portfolioAdmin, { name: 'Synthetic libSQL', kind: 'real', opening: {
    effective_at: '2026-11-20T12:00:00.000Z', positions: [], cash: { currency: 'EUR', amount: '100.01' }, provenance, correction_reason: null,
  } });
  const opening = await service.opening(portfolioReader, row.id);
  const journals = new LibsqlTransactionRepository(client);
  const journal = new TransactionService(journals, { get: async () => opening }, instruments,
    { portfolio_id: row.id, kind: row.kind, owner_subject: row.owner_subject, opening_id: opening.id, opening_revision: 1 }, () => now);
  return { client, registry, service, row, opening, journals, journal };
}
const deposit = { type: 'deposit', amount: '10.01', currency: 'EUR', effective_at: '2026-11-21T10:00:00.000Z', provenance } as const;

describe('native libSQL financial persistence (synthetic only)', () => {
  it('preserves decimals, receipts and conflict rollback with native write batches', async () => {
    const f = await fixture();
    const first = await f.journal.append(portfolioAdmin, f.row.id, deposit, 0, 'same');
    expect(first.balances.cash.amount).toBe('110.02');
    expect(await f.journal.append(portfolioAdmin, f.row.id, deposit, 0, 'same')).toEqual(first);
    await expect(f.journal.append(portfolioAdmin, f.row.id, { ...deposit, amount: '11' }, 0, 'same')).rejects.toMatchObject({ code: 'idempotency_conflict' });
    const stale = { event: { ...first.event, id: crypto.randomUUID() }, balances: first.balances };
    await expect(f.journals.append(f.row.id, 0, stale, { subject: portfolioAdmin.subject, key: 'stale', canonical_input: 'stale' })).rejects.toMatchObject({ status: 412 });
    expect((await f.journals.get(f.row.id)).events).toHaveLength(1);
    expect((await f.client.execute('SELECT count(*) n FROM transaction_outcomes')).rows[0]!.n).toBe(1);
    const other = crypto.randomUUID();
    await expect(f.journals.append(other, 0, { event: { ...first.event, id: crypto.randomUUID(), portfolio_id: other },
      balances: { ...first.balances, portfolio_id: other, opening_id: crypto.randomUUID() } },
    { subject: portfolioAdmin.subject, key: 'bad', canonical_input: 'bad' })).rejects.toMatchObject({ code: 'opening_anchor_mismatch' });
    expect((await f.client.execute({ sql: 'SELECT count(*) n FROM transaction_journals WHERE portfolio_id=?', args: [other] })).rows[0]!.n).toBe(0);
  });

  it('scopes registry reads and archive CAS to the owner and retains immutable anchors', async () => {
    const f = await fixture();
    expect(await f.registry.get('other', f.row.id)).toBeNull();
    expect(await f.registry.opening('other', f.row.id)).toBeNull();
    expect(await f.registry.list('other', 10)).toEqual([]);
    expect(await f.registry.list(portfolioAdmin.subject, 10)).toEqual([f.row]);
    await expect(f.registry.archive('other', f.row.id, 1, now)).rejects.toMatchObject({ status: 412 });
    await expect(f.registry.create(f.row, f.opening)).rejects.toMatchObject({ code: 'portfolio_already_exists' });
    await expect(f.registry.create(f.row, { ...f.opening, id: crypto.randomUUID() })).rejects.toThrow('independent_opening_mismatch');
    expect(await f.registry.archive(portfolioAdmin.subject, f.row.id, 1, now)).toMatchObject({ status: 'archived', version: 2 });
    expect(await f.registry.opening(portfolioAdmin.subject, f.row.id)).toEqual(f.opening);
    await expect(f.registry.archive(portfolioAdmin.subject, f.row.id, 1, now)).rejects.toMatchObject({ status: 412 });
    await expect(f.journal.append(portfolioAdmin, f.row.id, deposit, 0, 'archived')).rejects.toMatchObject({ code: 'portfolio_write_denied' });
    expect((await f.client.execute('SELECT count(*) n FROM transaction_journals')).rows[0]!.n).toBe(0);
  });

  it('enforces subject, digest, CSRF, validity window and one-time consumption', async () => {
    const f = await fixture();
    const repo = new LibsqlFinancialApprovalRepository(f.client);
    const id = crypto.randomUUID(), digest = 'a'.repeat(64);
    const proposal = { portfolio_id: f.row.id, input: deposit, expected_version: 0, opening_id: f.opening.id,
      opening_revision: 1, idempotency_key: id, prepared_at: now, expires_at: '2026-11-21T12:05:00.000Z', digest } as const;
    await repo.create({ subject: portfolioAdmin.subject, proposal, summary: { synthetic: true }, status: 'prepared', csrf: null, approved_at: null, consumed_at: null });
    expect((await repo.get(id))?.proposal).toEqual(proposal);
    expect(await repo.setCsrf(id, 'other', 'csrf', now)).toBe(false);
    expect(await repo.setCsrf(id, portfolioAdmin.subject, 'csrf', '2026-11-21T11:59:59.000Z')).toBe(false);
    expect(await repo.setCsrf(id, portfolioAdmin.subject, 'csrf', proposal.expires_at)).toBe(false);
    expect(await repo.consume(id, portfolioAdmin.subject, digest, now)).toBe(false);
    expect(await repo.confirmSimulated(id, portfolioAdmin.subject, digest, now)).toBe(false);
    expect(await repo.setCsrf(id, portfolioAdmin.subject, 'csrf', now)).toBe(true);
    expect(await repo.approve(id, portfolioAdmin.subject, 'bad', now)).toBe(false);
    expect(await repo.approve(id, 'other', 'csrf', now)).toBe(false);
    expect(await repo.approve(id, portfolioAdmin.subject, 'csrf', now)).toBe(true);
    expect(await repo.consume(id, portfolioAdmin.subject, 'b'.repeat(64), now)).toBe(false);
    expect(await repo.consume(id, 'other', digest, now)).toBe(false);
    expect(await repo.consume(id, portfolioAdmin.subject, digest, proposal.expires_at)).toBe(false);
    expect(await repo.consume(id, portfolioAdmin.subject, digest, now)).toBe(true);
    expect(await repo.consume(id, portfolioAdmin.subject, digest, now)).toBe(false);
    expect((await repo.get(id))?.status).toBe('consumed');
    const simulated = { ...proposal, idempotency_key: crypto.randomUUID(), version: 2 as const, kind: 'simulated' as const };
    await repo.create({ subject: portfolioAdmin.subject, proposal: simulated, summary: {}, status: 'prepared', csrf: null, approved_at: null, consumed_at: null });
    expect(await repo.confirmSimulated(simulated.idempotency_key, portfolioAdmin.subject, digest, now)).toBe(true);
    expect(await repo.confirmSimulated(simulated.idempotency_key, portfolioAdmin.subject, digest, now)).toBe(false);
  });

  it('sanitizes driver failures without leaking SQL or bindings', async () => {
    const db: LibsqlDatabase = { execute: async () => { throw new Error('private SQL binding'); }, batch: async () => { throw new Error('private SQL binding'); } };
    await expect(new LibsqlTransactionRepository(db).get(crypto.randomUUID())).rejects.toThrow('Transaction storage operation failed');
    await expect(new LibsqlFinancialApprovalRepository(db).get(crypto.randomUUID())).rejects.toThrow('Financial approval storage failed');
    await expect(new LibsqlPortfolioRegistryRepository(db).list('synthetic', 1)).rejects.toThrow('Portfolio registry storage failed');
    await expect(new LibsqlOperationalOpeningRepository(db, { portfolio_id: crypto.randomUUID(), id: crypto.randomUUID(), owner_subject: 'synthetic', historical_opening_id: crypto.randomUUID(), historical_opening_revision: 1 }).get()).rejects.toThrow('Operational opening storage failed');
  });

  it('round-trips an operational reference and rejects mismatched bindings and replacement', async () => {
    const f = await fixture();
    const historical = openingStateSchema.parse({ ...f.opening, id: crypto.randomUUID(), effective_at: '2026-11-19T00:00:00.000Z' });
    await f.client.execute({ sql: 'INSERT INTO opening_revisions (revision,id,effective_at,recorded_at,payload_json) VALUES (?,?,?,?,?)',
      args: [1, historical.id, historical.effective_at, historical.recorded_at, JSON.stringify(historical)] });
    const reference = operationalOpeningSchema.parse({ portfolio_id: crypto.randomUUID(), owner_subject: portfolioAdmin.subject,
      historical_opening_id: historical.id, historical_opening_revision: 1, opening: { ...f.opening, id: crypto.randomUUID() },
      cash_provenance: provenance, reason: 'Synthetic restart' });
    const binding = { portfolio_id: reference.portfolio_id, owner_subject: reference.owner_subject, id: reference.opening.id,
      historical_opening_id: historical.id, historical_opening_revision: 1 };
    const repo = new LibsqlOperationalOpeningRepository(f.client, binding);
    expect(await repo.get()).toBeNull();
    await expect(repo.initialize({ ...reference, owner_subject: 'other' })).rejects.toMatchObject({ status: 403 });
    await repo.initialize(reference);
    expect(await repo.get()).toEqual(reference);
    await expect(repo.initialize(reference)).rejects.toMatchObject({ code: 'operational_opening_already_exists' });
    expect(await new LibsqlOperationalOpeningRepository(f.client, { ...binding, owner_subject: 'other' }).get()).toBeNull();
    await expect(new LibsqlOperationalOpeningRepository(f.client, { ...binding, historical_opening_revision: 2 }).get()).rejects.toMatchObject({ status: 403 });
    expect((await f.client.execute('PRAGMA foreign_key_check')).rows).toEqual([]);
  });
});
