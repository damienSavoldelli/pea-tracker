export interface VolumeResult {
  days: number;
  counts: { instruments: number; observations: number; receipts: number };
  logicalJsonBytes: number;
  sqlBytes: number;
  setupMs: number;
  transferMs: number;
  timings: Record<string, number>;
  peakRssBytes: number;
  phases: { name: string; rssBytes: number; heapUsedBytes: number; externalBytes: number }[];
  budget: { transferMs: number; rssBytes: number; sqlBytes: number };
  fidelity: 'exact-inventory-and-direct-reads';
  node: string;
  platform: string;
  arch: string;
}
export function measureVolume(days: number): Promise<VolumeResult>;
