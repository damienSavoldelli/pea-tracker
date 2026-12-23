import { describe, it, expect } from 'vitest';
import { measureVolume } from './helpers/b24-volume.mjs';

describe('B2.4 bounded synthetic typed transfer volume', () => {
  for (const days of [1, 5, 22]) {
    it(`measures ${days} weekdays with exact typed fidelity within the fixed local budget`, async () => {
      const result = await measureVolume(days);
      expect(result.counts).toEqual({ instruments: 20, observations: 520 * days, receipts: 26 * days });
      expect(result.fidelity).toBe('exact-inventory-and-direct-reads');
      expect(result.transferMs).toBeLessThanOrEqual(result.budget.transferMs);
      expect(result.peakRssBytes).toBeLessThanOrEqual(result.budget.rssBytes);
      expect(result.sqlBytes).toBeLessThanOrEqual(result.budget.sqlBytes);
      console.log('B24_VOLUME ' + JSON.stringify(result));
    }, 180000);
  }
});
