import type { Client } from '@libsql/client';
export function openLibsql(): Promise<{ client: Client; connect(): Promise<Client>; close(): Promise<void> }>;
