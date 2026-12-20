import { createClient } from '@libsql/client/web';
import { LibsqlTransactionRepository } from '../../../src/adapters/libsql/transactions.ts';
import { LibsqlFinancialApprovalRepository } from '../../../src/adapters/libsql/financial-approvals.ts';
import { LibsqlPortfolioRegistryRepository } from '../../../src/adapters/libsql/portfolio-registry.ts';
import { LibsqlInstrumentRepository } from '../../../src/adapters/libsql/instruments.ts';
import { LibsqlPortfolioRepository } from '../../../src/adapters/libsql/portfolio.ts';
import { LibsqlQuotationRepository } from '../../../src/adapters/libsql/quotations.ts';
import { TransactionService } from '../../../src/application/transactions.ts';
import { FinancialMcpService } from '../../../src/application/financial-mcp.ts';
import { applyTransaction, initialJournalBalances } from '../../../src/domain/transactions.ts';

const target = /^libsql:\/\/pea-tracker-poc-[a-z0-9-]+\.aws-eu-central-1\.turso\.io\/?$/i;
const existingTables = ['poc_instruments', 'poc_observations', 'poc_receipts'];
const now = '2026-11-21T12:00:00.000Z';
const writer = { subject: 'synthetic-b23-cloud', permissions: ['portfolio:read', 'portfolio:write'] };
const approver = { subject: writer.subject, permissions: ['portfolio:read', 'portfolio:approve'] };
const json = value => Response.json(value);
function partialResponse(value, ctx) {
  const encoder = new TextEncoder();
  return new Response(new ReadableStream({ start(controller) {
    controller.enqueue(encoder.encode('{"ok":true,"outcome":'));
    ctx.waitUntil((async () => {
      await new Promise(resolve => setTimeout(resolve, 600));
      try { controller.enqueue(encoder.encode(JSON.stringify(value) + '}')); controller.close(); } catch { /* caller canceled */ }
    })());
  } }), { headers: { 'Content-Type': 'application/json', 'Content-Encoding': 'identity', 'Cache-Control': 'no-transform' } });
}
async function preserved(db) {
  const objects = (await db.execute("SELECT type,name,sql FROM sqlite_master WHERE name LIKE 'poc_%' ORDER BY type,name")).rows;
  const tables = [];
  for (const name of existingTables) tables.push((await db.execute(`SELECT * FROM ${name} ORDER BY 1`)).rows);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify({ objects, tables }))));
  return [...digest].map(n => n.toString(16).padStart(2, '0')).join('');
}
function financial(db, p, fault) {
  const actual = db;
  if (fault) db = { execute: actual.execute.bind(actual), batch: async (statements, mode) => {
    if (fault === 'before') throw Error('Synthetic transport failure');
    await actual.batch(statements, mode); throw Error('Synthetic response lost');
  } };
  const instruments = new LibsqlInstrumentRepository(actual);
  const journal = new TransactionService(new LibsqlTransactionRepository(db), { get: async () => p.opening }, instruments,
    p.binding, () => now);
  const approvals = new LibsqlFinancialApprovalRepository(actual);
  return new FinancialMcpService(journal, { portfolio_id: p.binding.portfolio_id, owner_subject: writer.subject },
    approvals, () => now, 'https://synthetic.example.invalid', { format: 2, kind: 'real', check: async () => {
      const row = await new LibsqlPortfolioRegistryRepository(actual).get(writer.subject, p.binding.portfolio_id);
      if (!row || row.status !== 'active') throw Error('Synthetic policy denied');
      return row;
    } });
}
export default {
  async fetch(request, env, ctx) {
    if (!target.test(env.TURSO_DATABASE_URL ?? '') || !env.TURSO_AUTH_TOKEN) return json({ ok: false, code: 'destination_unverified' });
    const url = new URL(request.url);
    const db = createClient({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN, intMode: 'number' });
    let streamOwnsClient = false;
    try {
      const p = request.method === 'POST' ? await request.json() : {};
      const route = url.pathname;
      if (route === '/preflight') {
        const objects = (await db.execute("SELECT type,name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name")).rows;
        return json({ ok: true, destination: 'pea-tracker-poc', fingerprint: await preserved(db), objects,
          sqlite: (await db.execute('SELECT sqlite_version() v')).rows[0].v,
          foreign_keys: (await db.execute('PRAGMA foreign_keys')).rows[0].foreign_keys });
      }
      if (route === '/migrate') {
        const existing = (await db.execute("SELECT name FROM sqlite_master WHERE name NOT LIKE 'sqlite_%'")).rows;
        if (existing.some(row => !row.name.startsWith('poc_')) || p.names.some(name => existing.some(row => row.name === name)))
          return json({ ok: false, code: 'isolation_refused' });
        const before = await preserved(db);
        const completed = [];
        for (const migration of p.migrations) {
          if (/\bpoc_/i.test(migration.sql)) throw Error('Existing namespace forbidden');
          const tx = await db.transaction('write');
          try { await tx.executeMultiple(migration.sql); await tx.commit(); completed.push(migration.name); }
          catch (error) { await tx.rollback(); throw error; }
          finally { tx.close(); }
        }
        return json({ ok: true, completed, existing_preserved: before === await preserved(db) });
      }
      if (route === '/sql') {
        if (/\bpoc_|\bDROP\b|\bDELETE\b|\bALTER\b/i.test(p.sql)) throw Error('SQL scope refused');
        const result = await db.execute({ sql: p.sql, args: p.args ?? [] });
        return json({ ok: true, rows: result.rows, rowsAffected: result.rowsAffected });
      }
      if (route === '/seed') {
        await new LibsqlInstrumentRepository(db).create(p.instrument, p.instrumentReplay);
        await new LibsqlPortfolioRegistryRepository(db).create(p.portfolio, p.opening);
        return json({ ok: true });
      }
      if (route === '/hold') {
        const tx = await db.transaction('write');
        await tx.execute('SELECT 1');
        const encoder = new TextEncoder();
        streamOwnsClient = true;
        const stream = new ReadableStream({ start(controller) {
          const finish = (async () => {
            try {
              controller.enqueue(encoder.encode('held\n' + ' '.repeat(8192)));
              await new Promise(resolve => setTimeout(resolve, 1800));
              await tx.rollback(); controller.enqueue(encoder.encode('released\n')); controller.close();
            } catch { controller.error(Error('Synthetic lock probe failed')); }
            finally { tx.close(); db.close(); }
          })();
          ctx.waitUntil(finish);
        } });
        return new Response(stream, { headers: { 'Content-Type': 'text/event-stream', 'Content-Encoding': 'identity', 'Cache-Control': 'no-cache, no-transform' } });
      }
      if (route === '/append') return json({ ok: true, outcome: await new LibsqlTransactionRepository(db).append(p.portfolioId, p.expected, p.outcome, p.replay) });
      if (route === '/outcome') return json({ ok: true, outcome: applyTransaction(p.balances ?? initialJournalBalances(p.binding, p.opening), p.events ?? [], p.input,
        { id: crypto.randomUUID(), recorded_at: now, actor: writer.subject }) });
      if (route === '/append-loss') return partialResponse(await new LibsqlTransactionRepository(db).append(p.portfolioId, p.expected, p.outcome, p.replay), ctx);
      if (route === '/replay') return json({ ok: true, outcome: await new LibsqlTransactionRepository(db).replay(p.portfolioId, p.replay) });
      if (route === '/archive') return json({ ok: true, portfolio: await new LibsqlPortfolioRegistryRepository(db).archive(writer.subject, p.portfolioId, p.expected, now) });
      if (route === '/instrument-cas') return json({ ok: true, instrument: await new LibsqlInstrumentRepository(db).update(p.id, 1, { name: 'Synthetic Cloud CAS' }, now) });
      if (route === '/opening-cas') return json({ ok: true, opening: await new LibsqlPortfolioRepository(db).append(p.opening, 0, p.replay) });
      if (route === '/quotes') return json({ ok: true, records: await new LibsqlQuotationRepository(db).append(p.records, p.replay) });
      if (route === '/snapshot') return json({ ok: true, snapshot: await new LibsqlQuotationRepository(db).snapshot(p.selector) });
      if (route === '/approval-page') { await financial(db, p).confirmationPage(approver, p.command.operation_id, 'synthetic-csrf'); return json({ ok: true }); }
      if (route === '/approval-cas') return json({ ok: true, approved: await new LibsqlFinancialApprovalRepository(db).approve(p.command.operation_id, writer.subject, 'synthetic-csrf', now) });
      if (route === '/prepare') return json({ ok: true, prepared: await financial(db, p).prepare(writer, p.binding.portfolio_id, p.input) });
      if (route === '/approve') {
        const service = financial(db, p);
        await service.confirmationPage(approver, p.command.operation_id, 'synthetic-csrf');
        await service.approve(approver, p.command.operation_id, 'synthetic-csrf');
        return json({ ok: true });
      }
      if (route === '/confirm') return json({ ok: true, outcome: await financial(db, p, p.fault).confirm(writer, p.command) });
      if (route === '/confirm-loss') return partialResponse(await financial(db, p).confirm(writer, p.command), ctx);
      if (route === '/consume') return json({ ok: true, consumed: await new LibsqlFinancialApprovalRepository(db).consume(p.id, writer.subject, p.digest, now) });
      if (route === '/finish') return json({ ok: true, fingerprint: await preserved(db),
        foreign_keys: (await db.execute('PRAGMA foreign_key_check')).rows,
        integrity: (await db.execute('PRAGMA integrity_check')).rows });
      return json({ ok: false, code: 'unknown_route' });
    } catch (error) {
      const code = typeof error?.code === 'string' && /^[A-Za-z0-9_]{1,80}$/.test(error.code) ? error.code : 'storage_failure';
      return json({ ok: false, code, status: error?.status ?? 500 });
    } finally { if (!streamOwnsClient) db.close(); }
  },
};
