import { PortfolioReadService } from '../../src/application/portfolio-reads';
import { PortfolioRegistryService } from '../../src/application/portfolio-registry';
import { PortfolioService } from '../../src/application/portfolio';
import { TransactionService } from '../../src/application/transactions';
import { FinancialMcpService } from '../../src/application/financial-mcp';
import { QuotationService } from '../../src/application/quotations';
import { D1PortfolioRegistryRepository } from '../../src/adapters/d1/portfolio-registry';
import { D1TransactionRepository } from '../../src/adapters/d1/transactions';
import { D1PortfolioRepository } from '../../src/adapters/d1/portfolio';
import { D1OperationalOpeningRepository } from '../../src/adapters/d1/operational-opening';
import { D1FinancialApprovalRepository } from '../../src/adapters/d1/financial-approvals';
import { LibsqlPortfolioRegistryRepository } from '../../src/adapters/libsql/portfolio-registry';
import { LibsqlInstrumentRepository } from '../../src/adapters/libsql/instruments';
import { LibsqlTransactionRepository } from '../../src/adapters/libsql/transactions';
import { LibsqlPortfolioRepository } from '../../src/adapters/libsql/portfolio';
import { LibsqlQuotationRepository } from '../../src/adapters/libsql/quotations';
import { LibsqlFinancialApprovalRepository } from '../../src/adapters/libsql/financial-approvals';
import type { LibsqlDatabase } from '../../src/adapters/libsql/database';
import type { Principal } from '../../src/application/authorization';
import type { PerformanceReference } from '../../src/domain/performance';
import { operationalOpeningSchema } from '../../src/domain/operational-opening';
import { quotationFixture, observation, quotationCollector, selector } from './quotations';
import { portfolioAdmin, firstId, openingInput, provenance } from './portfolio';

export const now = '2026-11-21T12:00:00.000Z';
export const reader: Principal = { subject: portfolioAdmin.subject, permissions: ['instruments:read', 'portfolio:read', 'quotes:read'] };
export const other: Principal = { ...reader, subject: 'synthetic-b24-other-owner' };
export const selection = { provider: selector.provider, price_kind: selector.price_kind, adjustment: selector.adjustment };

export async function recoveryFixture() {
  const f = await quotationFixture('d1');
  try {
    f.clock.now = now;
    const db = f.local!.db;
    const registry = new D1PortfolioRegistryRepository(db);
    const transactions = new D1TransactionRepository(db);
    const openings = new D1PortfolioRepository(db);
    const approvals = new D1FinancialApprovalRepository(db);
    const admin = new PortfolioRegistryService(registry, f.instruments, () => now);
    const input = { ...openingInput(), effective_at: '2026-11-20T12:00:00.000Z',
      cash: { currency: 'EUR', amount: '100' }, positions: [{ instrument_id: firstId, quantity: '2', declared_pru: '3.1200', currency: 'EUR', provenance }] };
    const real = await admin.create(portfolioAdmin, { name: 'Synthetic B24 real', kind: 'real', opening: input });
    const simulated = await admin.create(portfolioAdmin, { name: 'Synthetic B24 simulation', kind: 'simulated', opening: input });
    const archive = await admin.create(portfolioAdmin, { name: 'Synthetic B24 archive', kind: 'real', opening: input });
    const archived = await admin.archive(portfolioAdmin, archive.id, 1);
    const foreign = await admin.create({ ...portfolioAdmin, subject: other.subject }, { name: 'Synthetic B24 other owner', kind: 'real', opening: input });
    const historicalService = new PortfolioService(openings, f.instruments, () => now);
    const historical = await historicalService.append(portfolioAdmin, { ...openingInput(), effective_at: '2026-11-13T12:00:00.000Z' }, 0, 'synthetic-b24-history');
    const legacy = crypto.randomUUID();
    const operational = operationalOpeningSchema.parse({ portfolio_id: legacy, owner_subject: reader.subject,
      historical_opening_id: historical.id, historical_opening_revision: historical.revision,
      opening: { ...historical, id: crypto.randomUUID(), effective_at: input.effective_at }, cash_provenance: provenance, reason: 'Synthetic B24 operational' });
    await new D1OperationalOpeningRepository(db, { portfolio_id: legacy, owner_subject: reader.subject, id: operational.opening.id,
      historical_opening_id: historical.id, historical_opening_revision: 1 }).initialize(operational);
    await db.prepare(`INSERT INTO portfolios(id,owner_subject,name,kind,status,version,opening_source,opening_id,opening_revision,created_at,updated_at)
      VALUES (?,?,'Synthetic B24 legacy','real','active',1,'operational',?,1,?,?)`).bind(legacy, reader.subject, operational.opening.id, now, now).run();
    const opening = (await registry.opening(reader.subject, real.id))!;
    const binding = { portfolio_id: real.id, kind: real.kind, owner_subject: reader.subject, opening_id: opening.id, opening_revision: 1 };
    const journal = new TransactionService(transactions, { get: async () => opening }, f.instruments, binding, () => now);
    const financial = new FinancialMcpService(journal, { portfolio_id: real.id, owner_subject: reader.subject }, approvals, () => now, 'https://synthetic.example.invalid', {
      format: 2, kind: 'real', check: async () => real,
    });
    const writer: Principal = { subject: reader.subject, permissions: ['portfolio:read', 'portfolio:write'] };
    const approver: Principal = { subject: reader.subject, permissions: ['portfolio:read', 'portfolio:approve'] };
    const deposit = { type: 'deposit', amount: '10.01', currency: 'EUR', effective_at: now, provenance };
    const prepared = await financial.prepare(writer, real.id, deposit);
    const approved = await financial.prepare(writer, real.id, deposit);
    await financial.confirmationPage(approver, approved.operation_id, 'synthetic-b24-csrf');
    await financial.approve(approver, approved.operation_id, 'synthetic-b24-csrf');
    const consumed = await financial.prepare(writer, real.id, deposit);
    await financial.confirmationPage(approver, consumed.operation_id, 'synthetic-b24-csrf');
    await financial.approve(approver, consumed.operation_id, 'synthetic-b24-csrf');
    const receipt = await financial.confirm(writer, { operation_id: consumed.operation_id, digest: consumed.proposal.digest });
    const uncertain = await financial.prepare(writer, real.id, deposit);
    await financial.confirmationPage(approver, uncertain.operation_id, 'synthetic-b24-csrf');
    await financial.approve(approver, uncertain.operation_id, 'synthetic-b24-csrf');
    await approvals.consume(uncertain.operation_id, reader.subject, uncertain.proposal.digest, now);
    // Populate another journal through the existing domain rules, independently of the restore.
    const simOpening = (await registry.opening(reader.subject, simulated.id))!;
    await new TransactionService(transactions, { get: async () => simOpening }, f.instruments, {
      portfolio_id: simulated.id, kind: simulated.kind, owner_subject: reader.subject, opening_id: simOpening.id, opening_revision: 1,
    }, () => now).append(writer, simulated.id, { ...deposit, type: 'buy', instrument_id: firstId, quantity: '0.000000000001', amount: '0.01', fees: '0' }, 0, 'synthetic-b24-buy');
    await f.service.ingest(quotationCollector, { observations: [observation({ price: '9007199254740993.1200',
      market_timestamp: '2026-11-21T11:59:00.000Z', fetched_at: now, session_date: '2026-11-21' })] }, 'synthetic-b24-quotes');
    // Explicit extra synthetic tables qualify driver boundaries and row multiplicity.
    await db.batch([
      db.prepare('CREATE TABLE b24_storage(id INTEGER PRIMARY KEY, value, decimal_text TEXT, json_text TEXT)'),
      db.prepare(`INSERT INTO b24_storage VALUES (1,NULL,'3.1200','{ "a": 1, "b": null }'),(2,'','0.000000000001','{"b":null,"a":1}'),
        (3,'null','9007199254740993.1200','null'),(4,9223372036854775807,'0','[]'),(5,-9223372036854775808,'0','{}'),(6,X'00FF107F','0','{}')`),
      db.prepare('CREATE TABLE b24_multiset(value TEXT)'),
      db.prepare("INSERT INTO b24_multiset VALUES ('duplicate'),('duplicate'),('distinct')"),
      db.prepare('CREATE TABLE b24_empty(value TEXT)'),
    ]);
    const references = new Map<string, PerformanceReference>([[real.id, { source_type: 'broker_statement', portfolio_id: real.id, kind: real.kind,
      opening_state: { id: opening.id, revision: 1 }, journal: { version: 0 }, evaluated_at: input.effective_at, market_date: '2026-11-20',
      timestamp_precision: 'session_date', currency: 'EUR', securities_value: '6.24', cash_value: '100', total_value: '106.24',
      provenance: { source: 'Synthetic B24 broker', reference: 'synthetic', owner_confirmed: true } }]]);
    const sourceReads = new PortfolioReadService({ registry, instruments: f.instruments, transactions, quotations: f.service, references, clock: () => now });
    const restored = (client: LibsqlDatabase) => {
      const targetInstruments = new LibsqlInstrumentRepository(client);
      const targetTransactions = new LibsqlTransactionRepository(client);
      const targetOpenings = new LibsqlPortfolioRepository(client);
      return {
        reads: new PortfolioReadService({ registry: new LibsqlPortfolioRegistryRepository(client), instruments: targetInstruments,
          transactions: targetTransactions, quotations: new QuotationService(new LibsqlQuotationRepository(client), targetInstruments, [], () => now, () => f.context),
          references, clock: () => now }),
        historical: new PortfolioService(targetOpenings, targetInstruments, () => now),
        approvals: new LibsqlFinancialApprovalRepository(client), transactions: targetTransactions,
      };
    };
    return { ...f, db, sourceReads, restored, historicalService, historical, real, simulated, archived, foreign, legacy,
      approvals, transactions, receipt, intents: { prepared, approved, consumed, uncertain }, binding };
  } catch (error) { await f.dispose(); throw error; }
}
