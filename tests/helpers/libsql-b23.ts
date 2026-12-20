import { afterEach } from 'vitest';
import { openLibsql } from './libsql.mjs';
import type { LibsqlDatabase } from '../../src/adapters/libsql/database';
import { LibsqlTransactionRepository } from '../../src/adapters/libsql/transactions';
import { LibsqlFinancialApprovalRepository } from '../../src/adapters/libsql/financial-approvals';
import { LibsqlPortfolioRegistryRepository } from '../../src/adapters/libsql/portfolio-registry';
import { LibsqlInstrumentRepository } from '../../src/adapters/libsql/instruments';
import { LibsqlPortfolioRepository } from '../../src/adapters/libsql/portfolio';
import { LibsqlQuotationRepository } from '../../src/adapters/libsql/quotations';
import { PortfolioRegistryService } from '../../src/application/portfolio-registry';
import { TransactionService } from '../../src/application/transactions';
import { FinancialMcpService } from '../../src/application/financial-mcp';
import { createInstrumentSchema } from '../../src/domain/instruments';
import { openingStateSchema } from '../../src/domain/portfolio';
import { applyTransaction, initialJournalBalances } from '../../src/domain/transactions';
import { firstId, openingInput, portfolioAdmin, portfolioReader, provenance } from './portfolio';
import { observation } from './quotations';
import type { Principal } from '../../src/application/authorization';

export const now = '2026-11-21T12:00:00.000Z';
export const deposit = { type: 'deposit', amount: '10.01', currency: 'EUR', effective_at: now, provenance } as const;
export const writer: Principal = { subject: portfolioAdmin.subject, permissions: ['portfolio:read', 'portfolio:write'] };
export const approver: Principal = { subject: writer.subject, permissions: ['portfolio:read', 'portfolio:approve'] };
const cleanups: (() => Promise<void>)[] = [];
afterEach(async () => { for (const close of cleanups.splice(0).reverse()) await close(); });

export async function fixture() {
  const local = await openLibsql(); cleanups.push(local.close);
  const peer = await local.connect();
  const instruments = new LibsqlInstrumentRepository(local.client);
  const metadata = createInstrumentSchema.parse({ name: 'Synthetic B2.3', kind: 'etf', quote_currency: 'EUR', price_unit: 'currency_unit' });
  const instrument = { ...metadata, id: firstId, version: 1, created_at: now, updated_at: now };
  await instruments.create(instrument, { subject: writer.subject, key: 'instrument', canonicalInput: JSON.stringify(metadata) });
  const registry = new LibsqlPortfolioRegistryRepository(local.client);
  const admin = new PortfolioRegistryService(registry, instruments, () => now);
  const row = await admin.create(portfolioAdmin, { name: 'Synthetic B2.3', kind: 'real', opening: {
    effective_at: '2026-11-20T12:00:00.000Z', positions: [], cash: { currency: 'EUR', amount: '100' }, provenance, correction_reason: null,
  } });
  const opening = await admin.opening(portfolioReader, row.id);
  const binding = { portfolio_id: row.id, kind: row.kind, owner_subject: row.owner_subject, opening_id: opening.id, opening_revision: 1 };
  const repository = (db: LibsqlDatabase) => new LibsqlTransactionRepository(db);
  const journal = (db: LibsqlDatabase) => new TransactionService(repository(db), { get: async () => opening }, instruments, binding, () => now);
  const financial = (db: LibsqlDatabase, approvalsDb: LibsqlDatabase = db) => new FinancialMcpService(journal(db), { portfolio_id: row.id, owner_subject: row.owner_subject },
    new LibsqlFinancialApprovalRepository(approvalsDb), () => now, 'https://synthetic.example.invalid', {
      format: 2, kind: 'real', check: async principal => {
        const selected = await new LibsqlPortfolioRegistryRepository(db).get(principal.subject, row.id);
        if (!selected || selected.status !== 'active') throw new Error('Synthetic policy denied');
        return selected;
      },
    });
  const outcome = () => applyTransaction(initialJournalBalances(binding, opening), [], deposit,
    { id: crypto.randomUUID(), recorded_at: now, actor: writer.subject });
  const replay = (key: string, canonical_input = key) => ({ subject: writer.subject, key, canonical_input });
  const prepare = async () => {
    const service = financial(local.client);
    const prepared = await service.prepare(writer, row.id, deposit);
    await service.confirmationPage(approver, prepared.operation_id, 'synthetic-csrf');
    await service.approve(approver, prepared.operation_id, 'synthetic-csrf');
    return { prepared, command: { operation_id: prepared.operation_id, digest: prepared.proposal.digest } };
  };
  const counts = async () => {
    const result = await peer.execute(`SELECT
      (SELECT count(*) FROM transaction_journals) journals,
      (SELECT count(*) FROM transaction_events) events,
      (SELECT count(*) FROM transaction_outcomes) receipts,
      (SELECT coalesce(max(version),0) FROM transaction_journals) version`);
    return Object.fromEntries(result.columns.map(name => [name, result.rows[0]![name]]));
  };
  return { ...local, peer, instruments, instrument, metadata, registry, row, opening, binding, repository, journal, financial, outcome, replay, prepare, counts };
}

/** Execute real storage then lose its response, or fail before sending it.
 * These bounded fault models do not simulate a network/server crash. */
export function interrupted(db: LibsqlDatabase, point: 'before' | 'after', operation: 'batch' | 'execute' = 'batch'): LibsqlDatabase {
  return {
    execute: async statement => {
      const sql = typeof statement === 'string' ? statement : statement.sql;
      if (operation !== 'execute' || !sql.includes("SET status='consumed'")) return db.execute(statement);
      if (point === 'before') throw new Error('Synthetic transport failure');
      await db.execute(statement); throw new Error('Synthetic response lost');
    },
    batch: async (statements, mode) => {
      if (operation !== 'batch') return db.batch(statements, mode);
      if (point === 'before') throw new Error('Synthetic transport failure');
      await db.batch(statements, mode); throw new Error('Synthetic response lost');
    },
  };
}

