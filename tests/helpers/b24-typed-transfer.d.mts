import type { Reader, Snapshot } from './b24-recovery.mjs';
export function exportTypedSql(reader: Reader, expected: Snapshot, path: string): Promise<{ path: string }>;
export function qualifyTypedSql(path: string, expected: Snapshot, destination: string): Promise<{
  compared: true; integrity: { integrity: 'ok'; foreignKeys: [] }; published: false;
}>;
