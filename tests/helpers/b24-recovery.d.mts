import type { Client } from '@libsql/client';
export type Cell = ['null', null] | ['integer' | 'text' | 'blob', string];
export interface Snapshot {
  format: number;
  catalogue: { type: string; name: string; tbl_name: string; sql: string | null }[];
  tables: { name: string; columns: { name: string; [key: string]: unknown }[]; foreignKeys: unknown[];
    indexes: unknown[]; indexDetails: unknown[]; rows: Cell[][] }[];
}
export interface Reader { read(sql: string): Promise<unknown[]>; batch(sql: string[]): Promise<unknown[][]> }
export function d1Reader(db: D1Database): Reader;
export function libsqlReader(client: Client): Reader;
export function inventory(reader: Reader): Promise<Snapshot>;
export function differences(expected: unknown, actual: unknown, path?: string): string[];
export function saveAuthenticated(path: string, bytes: Uint8Array, key: Uint8Array): Promise<void>;
export function recoverAuthenticated(path: string, key: Uint8Array): Promise<Uint8Array>;
export function integrity(client: Pick<Client, 'execute'>): Promise<{ integrity: 'ok'; foreignKeys: [] }>;
export function restoreSnapshot(snapshot: Snapshot, expected: Snapshot, destination: string, options?: { failAfterRows?: number }): Promise<void>;
