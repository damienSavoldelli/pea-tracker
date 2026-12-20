import type { Client } from '@libsql/client';
export function openLibsql(): Promise<{ client: Client; close(): Promise<void> }>;
