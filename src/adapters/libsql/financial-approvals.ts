import { statement, execute, first, type LibsqlDatabase } from './database';
import { financialProposalSchema } from '../../domain/financial-proposal';
import type { FinancialApproval, FinancialApprovalRepository } from '../../ports/financial-approval';

interface Row {
  subject: string; proposal_json: string; summary_json: string; status: FinancialApproval['status'];
  csrf: string | null; approved_at: string | null; consumed_at: string | null;
}
export class LibsqlFinancialApprovalRepository implements FinancialApprovalRepository {
  constructor(private readonly db: LibsqlDatabase) {}
  async create(row: FinancialApproval) {
    if (row.status !== 'prepared' || row.csrf !== null || row.approved_at !== null || row.consumed_at !== null) throw new Error('Invalid initial approval');
    const p = financialProposalSchema.parse(row.proposal);
    await storage(execute(this.db, statement(`INSERT INTO financial_approvals
      (id,subject,digest,prepared_at,expires_at,proposal_json,summary_json) VALUES (?,?,?,?,?,?,?)`, p.idempotency_key, row.subject, p.digest, p.prepared_at, p.expires_at, JSON.stringify(p), JSON.stringify(row.summary))));
  }
  async get(id: string): Promise<FinancialApproval | null> {
    const row = await storage(first<Row>(this.db, statement('SELECT * FROM financial_approvals WHERE id=?', id)));
    return row ? { subject: row.subject, proposal: financialProposalSchema.parse(JSON.parse(row.proposal_json)),
      summary: JSON.parse(row.summary_json), status: row.status, csrf: row.csrf,
      approved_at: row.approved_at, consumed_at: row.consumed_at } : null;
  }
  private async update(sql: string, values: string[]) {
    return (await storage(execute(this.db, statement(sql, ...values)))).rowsAffected === 1;
  }
  async setCsrf(id: string, subject: string, csrf: string, now: string) {
    return this.update(`UPDATE financial_approvals SET csrf=? WHERE id=? AND subject=? AND status='prepared'
      AND prepared_at<=? AND expires_at>?`, [csrf, id, subject, now, now]);
  }
  async approve(id: string, subject: string, csrf: string, now: string) {
    return this.update(`UPDATE financial_approvals SET status='approved',approved_at=?,csrf=NULL
      WHERE id=? AND subject=? AND csrf=? AND status='prepared' AND prepared_at<=? AND expires_at>?`, [now, id, subject, csrf, now, now]);
  }
  async consume(id: string, subject: string, digest: string, now: string) {
    return this.update(`UPDATE financial_approvals SET status='consumed',consumed_at=?
      WHERE id=? AND subject=? AND digest=? AND status='approved' AND prepared_at<=? AND expires_at>?`, [now, id, subject, digest, now, now]);
  }
  async confirmSimulated(id: string, subject: string, digest: string, now: string) {
    return this.update(`UPDATE financial_approvals SET status='approved',approved_at=?,csrf=NULL
      WHERE id=? AND subject=? AND digest=? AND status='prepared' AND prepared_at<=? AND expires_at>?
      AND json_extract(proposal_json,'$.version')=2 AND json_extract(proposal_json,'$.kind')='simulated'`,
    [now, id, subject, digest, now, now]);
  }
}

async function storage<T>(operation: Promise<T>): Promise<T> {
  try { return await operation; } catch { throw new Error('Financial approval storage failed'); }
}
