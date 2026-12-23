import type { Snapshot } from './b24-recovery.mjs';
export interface ExecutionIdentity { runId: string; sourceId: string; snapshotId: string; artifactId: string }
export interface RunnerInput {
  directory: string; identity: ExecutionIdentity; expected: Snapshot; key: Uint8Array;
  failAfterRows?: number;
  interrupt?: (point: 'before-publication' | 'after-publication') => void | Promise<void>;
}
export function digest(bytes: string | Uint8Array): string;
export function snapshotId(snapshot: Snapshot): string;
export function runSnapshot(input: RunnerInput): Promise<{ path: string; replayed: boolean }>;
export function terminateChild(input: RunnerInput, point: 'before-publication' | 'after-publication'): Promise<{ code: number | null; signal: string | null }>;
