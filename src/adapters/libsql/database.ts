import type { Client, InStatement, InValue, ResultSet } from '@libsql/client';

/** Injected client only: this layer neither creates connections nor reads credentials.
 * Composition must enable foreign keys and use number-mode integers (the client default).
 * SQL decimals remain TEXT; repositories retain domain decoding and error mapping.
 */
export type LibsqlDatabase = Pick<Client, 'execute' | 'batch'>;
export interface LibsqlResult<T> { rows: T[]; rowsAffected: number }

export function statement(sql: string, ...args: InValue[]): InStatement {
  return { sql, args };
}

function result<T>(value: ResultSet): LibsqlResult<T> {
  // Use column names only: libSQL rows also expose positional accessors.
  const rows = value.rows.map(row => Object.fromEntries(value.columns.map(name => [name, row[name]])) as T);
  return { rows, rowsAffected: value.rowsAffected };
}

export async function execute<T = Record<string, unknown>>(db: LibsqlDatabase, sql: InStatement): Promise<LibsqlResult<T>> {
  return result<T>(await db.execute(sql));
}

export async function first<T>(db: LibsqlDatabase, sql: InStatement): Promise<T | null> {
  return (await execute<T>(db, sql)).rows[0] ?? null;
}

/** One native transaction, including receipt writes and dependent reads. Never
 * emulate batching with Promise.all or a loop of client.execute calls.
 * Read-only snapshots explicitly use read mode; all writes use write mode.
 * Driver errors propagate internally for repository-specific, sanitized mapping.
 */
export async function batch<T = Record<string, unknown>>(
  db: LibsqlDatabase, statements: InStatement[], mode: 'write' | 'read' = 'write',
): Promise<LibsqlResult<T>[]> {
  return (await db.batch(statements, mode)).map(value => result<T>(value));
}
