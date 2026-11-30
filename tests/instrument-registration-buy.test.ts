import { expect, it } from 'vitest';
import { InstrumentService } from '../src/application/instruments';
import { MemoryInstrumentRepository } from '../src/adapters/memory/instruments';
import { MemoryTransactionRepository } from '../src/adapters/memory/transactions';
import { MemoryFinancialApprovalRepository } from '../src/adapters/memory/financial-approvals';
import { TransactionService } from '../src/application/transactions';
import { FinancialMcpService } from '../src/application/financial-mcp';
import { openingStateSchema } from '../src/domain/portfolio';
import { projectFinancialState } from '../src/domain/cost-basis';

it('registers a new synthetic instrument then records an approved V2 buy without any quotation or opening rewrite', async () => {
  const owner = 'synthetic-owner';
  const admin = { subject: 'synthetic-operator', permissions: ['instruments:admin'] as const };
  const writer = { subject: owner, permissions: ['portfolio:read', 'portfolio:write'] as const };
  const approver = { subject: owner, permissions: ['portfolio:read', 'portfolio:approve'] as const };
  const id = '00000000-0000-4000-8000-000000000099';
  const portfolioId = '10000000-0000-4000-8000-000000000001';
  const at = '2026-11-30T12:00:00.000Z';
  const provenance = { source: 'Synthetic broker confirmation', reference: null };
  const opening = openingStateSchema.parse({ id: '00000000-0000-4000-8000-000000000001', revision: 1,
    effective_at: '2026-11-20T12:00:00.000Z', recorded_at: '2026-11-20T12:00:00.000Z',
    positions: [], cash: { currency: 'EUR', amount: '100' }, provenance, correction_reason: null });
  const unchanged = structuredClone(opening);
  const instruments = new MemoryInstrumentRepository();
  const service = new InstrumentService(instruments, () => at, () => id);
  const metadata = { name: 'Synthetic newly registered stock', kind: 'stock', quote_currency: 'EUR', price_unit: 'currency_unit' };
  await expect(service.create(writer, metadata, 'synthetic-create')).rejects.toMatchObject({ status: 403 });
  const record = await service.create(admin, metadata, 'synthetic-create');
  const reader = { subject: owner, permissions: ['instruments:read'] as const };
  expect((await service.list(reader, {})).data.map(item => item.id)).toEqual([record.id]);
  const repository = new MemoryTransactionRepository();
  const transactions = new TransactionService(repository, { get: async () => structuredClone(opening) }, instruments,
    { portfolio_id: portfolioId, kind: 'real', owner_subject: owner, opening_id: opening.id, opening_revision: 1 }, () => at);
  const approvals = new MemoryFinancialApprovalRepository();
  const financial = new FinancialMcpService(transactions, { portfolio_id: portfolioId, owner_subject: owner }, approvals,
    () => at, 'https://approval.example.invalid', { format: 2, kind: 'real', check: async () => ({ id: portfolioId, name: 'Synthetic real', kind: 'real' }) });
  const prepared = await financial.prepare(writer, portfolioId, { type: 'buy', currency: 'EUR', amount: '20', fees: '1',
    instrument_id: id, quantity: '2', effective_at: at, provenance });
  const command = { operation_id: prepared.operation_id, digest: prepared.proposal.digest };
  expect((await repository.get(portfolioId)).events).toEqual([]);
  await expect(financial.confirm(writer, command)).rejects.toMatchObject({ code: 'financial_confirmation_required' });
  await expect(financial.approve(writer, prepared.operation_id, 'synthetic-csrf')).rejects.toMatchObject({ status: 403 });
  await financial.confirmationPage(approver, prepared.operation_id, 'synthetic-csrf');
  await financial.approve(approver, prepared.operation_id, 'synthetic-csrf');
  const result = await financial.confirm(writer, command);
  expect(result.balances).toMatchObject({ cash: { amount: '79' }, positions: [{ instrument_id: id, quantity: '2' }] });
  expect(await financial.confirm(writer, command)).toEqual(result);
  const state = await repository.get(portfolioId);
  expect(state.events).toHaveLength(1);
  const projection = projectFinancialState(opening, state.events, result.balances);
  expect(projection.costs.get(id)).toMatchObject({ remaining_cost: { value: '21' }, pru: { value: '10.5' } });
  expect(opening).toEqual(unchanged);
});
