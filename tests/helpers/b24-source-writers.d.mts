import type { Snapshot, Reader } from './b24-recovery.mjs';
export function barrier(): { promise: Promise<void>; release(): void };
export interface SyntheticWriter {
  state: string;
  epoch: number;
  admitted: number;
  refused: number;
  pending: Set<Promise<unknown>>;
  write(operation: string, payload: string, options?: { gate?: Promise<void>; fail?: boolean }): Promise<{ operation: string; seq: number }>;
  pause(): Promise<{ epoch: number; admitted: number }>;
  assertPaused(epoch?: number): void;
  resume(): void;
}
export function setupWriter(db: D1Database): Promise<SyntheticWriter>;
export function qualifyStopped(writer: SyntheticWriter, reader: Reader): Promise<{
  compared: true; published: false; snapshot: Snapshot;
}>;
export function measured(name: string, action: () => Promise<Record<string, unknown>>): Promise<void>;
export function saveMeasurements(): Promise<string>;
