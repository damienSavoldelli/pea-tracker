import type { LocalD1 } from './d1-local.mjs';
export function exportLocalSql(local: LocalD1, directory: string): Promise<{ path: string; sql: string; stdout: string }>;
import type { Client } from '@libsql/client';
import type { Snapshot } from './b24-recovery.mjs';
export function importPrivateSql(sql: string, path: string): Promise<Client>;
export function qualifySqlTransfer(sql: string, expected: Snapshot, destination: string): Promise<void>;
