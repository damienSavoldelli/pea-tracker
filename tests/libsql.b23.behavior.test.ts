import { describe, expect, it } from 'vitest';
import type { LibsqlDatabase } from '../src/adapters/libsql/database';
import { LibsqlFinancialApprovalRepository } from '../src/adapters/libsql/financial-approvals';
import { LibsqlPortfolioRegistryRepository } from '../src/adapters/libsql/portfolio-registry';
import { LibsqlInstrumentRepository } from '../src/adapters/libsql/instruments';
import { LibsqlPortfolioRepository } from '../src/adapters/libsql/portfolio';
import { LibsqlQuotationRepository } from '../src/adapters/libsql/quotations';
import { LibsqlOperationalOpeningRepository } from '../src/adapters/libsql/operational-opening';
import { openingStateSchema } from '../src/domain/portfolio';
import { operationalOpeningSchema } from '../src/domain/operational-opening';
import { firstId, openingInput, portfolioReader, provenance } from './helpers/portfolio';
import { observation } from './helpers/quotations';
import { now, deposit, writer, approver, fixture, interrupted } from './helpers/libsql-b23';

describe('B2.3 behavior, synthetic local libSQL', () => {
  it('preserves the D1 acquired movement/reversal trace and exact opening across reconnection', async () => {
    const f = await fixture();
    const service = f.journal(f.client);
    const original = await service.append(writer, f.row.id, deposit, 0, 'deposit');
    const trade = { ...deposit, type: 'buy' as const, amount: '0.01', quantity: '0.000000000001', instrument_id: firstId, fees: '0' };
    const bought = await service.append(writer, f.row.id, trade, 1, 'buy');
    expect(bought.balances.cash.amount).toBe('110');
    expect(bought.balances.positions[0]?.quantity).toBe('0.000000000001');
    const reversed = await service.append(writer, f.row.id, { type: 'reversal', reversal_of: bought.event.id,
      effective_at: now, reason: 'Synthetic correction', provenance }, 2, 'reverse');
    expect(reversed.balances.cash.amount).toBe('110.01');
    expect(reversed.balances.positions[0]?.quantity ?? '0').toBe('0');
    f.client.close(); f.peer.close();
    const restarted = await f.connect();
    expect(await f.journal(restarted).append(writer, f.row.id, deposit, 0, 'deposit')).toEqual(original);
    expect((await f.journal(restarted).get(portfolioReader, f.row.id)).balances).toEqual(reversed.balances);
    expect(await new LibsqlPortfolioRegistryRepository(restarted).opening(writer.subject, f.row.id)).toEqual(f.opening);
  });

  it('allows exactly one approval and one consumption across independent connections', async () => {
    const f = await fixture();
    const service = f.financial(f.client);
    const p = await service.prepare(writer, f.row.id, deposit);
    await service.confirmationPage(approver, p.operation_id, 'nonce');
    const repos = [f.client, f.peer].map(db => new LibsqlFinancialApprovalRepository(db));
    expect((await Promise.all(repos.map(repo => repo.approve(p.operation_id, writer.subject, 'nonce', now)))).filter(Boolean)).toHaveLength(1);
    expect((await Promise.all(repos.map(repo => repo.consume(p.operation_id, writer.subject, p.proposal.digest, now)))).filter(Boolean)).toHaveLength(1);
    f.client.close();
    expect(await new LibsqlFinancialApprovalRepository(await f.connect()).get(p.operation_id))
      .toMatchObject({ status: 'consumed', csrf: null, approved_at: now, consumed_at: now });
    expect(await f.counts()).toEqual({ journals: 0, events: 0, receipts: 0, version: 0 });
  });

  it('keeps exact-intent and independent-approver gates with libSQL and concurrent confirmation', async () => {
    const f = await fixture();
    const service = f.financial(f.client);
    const p = await service.prepare(writer, f.row.id, deposit);
    const command = { operation_id: p.operation_id, digest: p.proposal.digest };
    await expect(service.approve(writer, p.operation_id, 'nonce')).rejects.toMatchObject({ status: 403 });
    await expect(service.confirm(writer, command)).rejects.toMatchObject({ code: 'financial_confirmation_required' });
    await expect(service.confirm(writer, { ...command, confirmed: true })).rejects.toMatchObject({ code: 'invalid_financial_proposal' });
    await service.confirmationPage(approver, p.operation_id, 'nonce');
    await service.approve(approver, p.operation_id, 'nonce');
    await expect(service.confirm(writer, { ...command, digest: '0'.repeat(64) })).rejects.toMatchObject({ code: 'financial_proposal_mismatch' });
    const results = await Promise.allSettled([service, f.financial(f.peer)].map(s => s.confirm(writer, command)));
    expect(results.some(result => result.status === 'fulfilled')).toBe(true);
    for (const result of results) if (result.status === 'rejected') expect(['financial_confirmation_consumed', 'version_mismatch']).toContain(result.reason.code);
    const original = await f.financial(f.peer).confirm(writer, command);
    await f.journal(f.peer).append(writer, f.row.id, deposit, 1, 'later');
    expect(await service.confirm(writer, command)).toEqual(original);
    expect(await f.counts()).toEqual({ journals: 1, events: 2, receipts: 2, version: 2 });
  });

  it('rejects a stale V2 approval without consumption and never appends its stale intent', async () => {
    const f = await fixture();
    const { command } = await f.prepare();
    await f.journal(f.peer).append(writer, f.row.id, deposit, 0, 'competing');
    await expect(f.financial(f.client).confirm(writer, command)).rejects.toMatchObject({ status: 412, code: 'version_mismatch' });
    expect(await new LibsqlFinancialApprovalRepository(f.peer).get(command.operation_id)).toMatchObject({ status: 'approved' });
    expect(await f.counts()).toEqual({ journals: 1, events: 1, receipts: 1, version: 1 });
  });

  it('keeps a second confirmer closed while the consumed approval append is still in flight', async () => {
    const f = await fixture();
    const { command } = await f.prepare();
    let release!: () => void;
    let entered!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const started = new Promise<void>(resolve => { entered = resolve; });
    const paused: LibsqlDatabase = { execute: f.client.execute.bind(f.client), batch: async (statements, mode) => {
      entered(); await gate; return f.client.batch(statements, mode);
    } };
    const inflight = f.financial(paused, f.client).confirm(writer, command);
    try {
      await started;
      await expect(f.financial(f.peer).confirm(writer, command)).rejects.toMatchObject({ code: 'financial_confirmation_consumed' });
      expect(await f.counts()).toEqual({ journals: 0, events: 0, receipts: 0, version: 0 });
    } finally { release(); }
    const original = await inflight;
    expect(await f.financial(f.peer).confirm(writer, command)).toEqual(original);
    expect(await f.counts()).toEqual({ journals: 1, events: 1, receipts: 1, version: 1 });
  });

  it.each(['before', 'after'] as const)('handles %s-commit failure after approval consumption without executing twice', async point => {
    const f = await fixture();
    const { command } = await f.prepare();
    await expect(f.financial(interrupted(f.client, point), f.client).confirm(writer, command))
      .rejects.toThrow(/^Transaction storage operation failed$/);
    f.client.close();
    const restarted = await f.connect();
    expect(await new LibsqlFinancialApprovalRepository(restarted).get(command.operation_id)).toMatchObject({ status: 'consumed' });
    if (point === 'after') {
      const original = await f.financial(restarted).confirm(writer, command);
      expect(original.balances.cash.amount).toBe('110.01');
      expect(await f.financial(restarted).confirm(writer, command)).toEqual(original);
    } else {
      await expect(f.financial(restarted).confirm(writer, command)).rejects.toMatchObject({ code: 'financial_confirmation_consumed' });
    }
    expect(await f.counts()).toEqual(point === 'after'
      ? { journals: 1, events: 1, receipts: 1, version: 1 } : { journals: 0, events: 0, receipts: 0, version: 0 });
  });

  it('does not execute after losing the consume response; consumed-without-receipt remains closed', async () => {
    const f = await fixture();
    const { command } = await f.prepare();
    await expect(f.financial(f.client, interrupted(f.client, 'after', 'execute')).confirm(writer, command))
      .rejects.toThrow(/^Financial approval storage failed$/);
    expect(await new LibsqlFinancialApprovalRepository(f.peer).get(command.operation_id)).toMatchObject({ status: 'consumed' });
    await expect(f.financial(f.peer).confirm(writer, command)).rejects.toMatchObject({ code: 'financial_confirmation_consumed' });
    expect(await f.counts()).toEqual({ journals: 0, events: 0, receipts: 0, version: 0 });
  });

  it('deduplicates concurrent instrument creates and applies one instrument CAS', async () => {
    const f = await fixture();
    const repos = [f.client, f.peer].map(db => new LibsqlInstrumentRepository(db));
    const results = await Promise.all(repos.map(repo => repo.create({ ...f.instrument, id: crypto.randomUUID() },
      { subject: writer.subject, key: 'new', canonicalInput: JSON.stringify(f.metadata) })));
    expect(results[0]).toEqual(results[1]);
    const cas = await Promise.allSettled(repos.map(repo => repo.update(firstId, 1, { name: 'Synthetic contender' }, now)));
    expect(cas.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    for (const result of cas) if (result.status === 'rejected') expect(result.reason).toMatchObject({ code: 'version_mismatch' });
    expect((await f.peer.execute('SELECT count(*) n FROM instruments')).rows[0]!.n).toBe(2);
    expect((await f.peer.execute('SELECT count(*) n FROM instrument_create_outcomes')).rows[0]!.n).toBe(2);
  });

  it('enforces opening revision CAS across clients with no loser positions or receipt', async () => {
    const f = await fixture();
    const initial = openingInput();
    const state = openingStateSchema.parse({ ...initial, positions: [initial.positions[0]!], id: crypto.randomUUID(), revision: 1, recorded_at: now });
    const repos = [f.client, f.peer].map(db => new LibsqlPortfolioRepository(db));
    const results = await Promise.allSettled(repos.map((repo, index) => repo.append({ ...state, id: crypto.randomUUID() }, 0,
      { subject: writer.subject, key: `opening-${index}`, canonicalInput: `opening-${index}` })));
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    for (const result of results) if (result.status === 'rejected') expect(result.reason).toMatchObject({ code: 'version_mismatch' });
    expect((await f.peer.execute('SELECT count(*) n FROM opening_revisions')).rows[0]!.n).toBe(1);
    expect((await f.peer.execute('SELECT count(*) n FROM opening_outcomes')).rows[0]!.n).toBe(1);
    expect((await f.peer.execute('SELECT count(*) n FROM opening_positions')).rows[0]!.n).toBe(1);
  });

  it('deduplicates concurrent quotation natural identities and receipt replays', async () => {
    const f = await fixture();
    const repos = [f.client, f.peer].map(db => new LibsqlQuotationRepository(db));
    const record = { ...observation(), id: crypto.randomUUID(), recorded_at: now, source_price: '9007199254740993.1200', value_origin: 'provider_declared' as const };
    const results = await Promise.all(repos.map(repo => repo.append([{ ...record, id: crypto.randomUUID() }],
      { subject: writer.subject, key: 'quotes', canonicalInput: 'quotes' })));
    expect(results[0]).toEqual(results[1]);
    expect(await repos[1]!.append([{ ...record, id: crypto.randomUUID() }], { subject: writer.subject, key: 'natural', canonicalInput: 'natural' })).toEqual(results[0]);
    expect((await f.peer.execute('SELECT count(*) n FROM quotation_observations')).rows[0]!.n).toBe(1);
    expect((await f.peer.execute('SELECT count(*) n FROM quotation_batch_outcomes')).rows[0]!.n).toBe(2);
  });
  it('keeps one immutable operational initialization across competing payloads and reconnection', async () => {
    const f = await fixture();
    const historical = openingStateSchema.parse({ ...f.opening, id: crypto.randomUUID(), effective_at: '2026-11-19T00:00:00.000Z' });
    await f.client.execute({ sql: 'INSERT INTO opening_revisions (revision,id,effective_at,recorded_at,payload_json) VALUES (?,?,?,?,?)',
      args: [1, historical.id, historical.effective_at, historical.recorded_at, JSON.stringify(historical)] });
    const reference = operationalOpeningSchema.parse({ portfolio_id: crypto.randomUUID(), owner_subject: writer.subject,
      historical_opening_id: historical.id, historical_opening_revision: 1, opening: { ...f.opening, id: crypto.randomUUID() },
      cash_provenance: provenance, reason: 'Synthetic B2.3 opening' });
    const binding = { portfolio_id: reference.portfolio_id, owner_subject: reference.owner_subject, id: reference.opening.id,
      historical_opening_id: historical.id, historical_opening_revision: 1 };
    const variants = [reference, { ...reference, reason: 'Synthetic competing initialization' }];
    const results = await Promise.allSettled([f.client, f.peer].map((db, i) =>
      new LibsqlOperationalOpeningRepository(db, binding).initialize(variants[i]!)));
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1);
    for (const result of results) if (result.status === 'rejected') expect(result.reason).toMatchObject({ status: 409, code: 'operational_opening_already_exists' });
    const winner = variants[results.findIndex(result => result.status === 'fulfilled')]!;
    f.client.close();
    const restarted = new LibsqlOperationalOpeningRepository(await f.connect(), binding);
    expect(await restarted.get()).toEqual(winner);
    await expect(restarted.initialize(reference)).rejects.toMatchObject({ status: 409, code: 'operational_opening_already_exists' });
    expect(await restarted.get()).toEqual(winner);
    expect((await f.peer.execute('SELECT count(*) n FROM portfolio_operational_openings')).rows[0]!.n).toBe(1);
    expect((await f.peer.execute('PRAGMA foreign_key_check')).rows).toEqual([]);
  });

});
