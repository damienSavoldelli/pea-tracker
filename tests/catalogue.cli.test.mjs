import { afterEach, expect, it } from 'vitest';
import { mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const base = new URL('../.wrangler/catalogue-additions/', import.meta.url).pathname;
let directory;
afterEach(() => { if (directory) rmSync(directory, { recursive: true, force: true }); });
function fixture() {
  mkdirSync(base, { recursive: true, mode: 0o700 });
  directory = join(base, 'synthetic-cli-' + process.pid + '-' + crypto.randomUUID());
  mkdirSync(directory, { mode: 0o700 });
  const id = '00000000-0000-4000-8000-000000000099';
  writeFileSync(join(directory, 'catalogue.private.json'), JSON.stringify({
    instrument_id: id, instrument: { name: 'Synthetic CLI stock', kind: 'stock', isin: 'FR0000120271', quote_currency: 'EUR',
      price_unit: 'currency_unit', exchange_mic: 'XPAR', provider_symbol: 'SYNTHETIC.PA' },
    mapping: { instrument_id: id, symbol: 'SYNTHETIC.PA', currency: 'EUR', price_unit: 'currency_unit', reported_currency: 'EUR',
      exchange: 'PAR', timezone: 'Europe/Paris', quote_type: 'EQUITY' },
    created_at: '2026-11-30T12:00:00.000Z', idempotency_key: 'synthetic-cli' }), { mode: 0o600 });
}
const run = (...args) => spawnSync(process.execPath, ['scripts/catalogue-prepare.mjs', ...args], {
  cwd: new URL('../', import.meta.url), encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' }, timeout: 10000 });
it('prepares guarded SQL privately through the real CLI and never overwrites a prior generation', () => {
  fixture(); const first = run('--incremental', directory);
  expect(first.status, first.stderr).toBe(0);
  expect(first.stdout.trim()).toBe('catalogue_addition_prepared_offline_no_database_access');
  const sql = readFileSync(join(directory, 'instrument.sql'), 'utf8');
  expect(sql).toContain('catalogue_precondition_failed');
  expect(existsSync(join(directory, 'instrument-batch.private.json'))).toBe(false);
  expect(run('--incremental', directory).status).not.toBe(0);
  expect(readFileSync(join(directory, 'instrument.sql'), 'utf8')).toBe(sql);
});
it('rejects an operation directory outside the dedicated private root', () => {
  const result = run('--incremental', new URL('../', import.meta.url).pathname);
  expect(result.status).not.toBe(0); expect(result.stderr.trim()).toBe('catalogue_preparation_failed');
});
it('prepares identity only through the CLI without supplier configuration artifacts', () => {
  fixture(); const path = join(directory, 'catalogue.private.json'); const value = JSON.parse(readFileSync(path, 'utf8'));
  delete value.mapping; value.instrument.provider_symbol = null;
  writeFileSync(path, JSON.stringify(value), { mode: 0o600 });
  const result = run('--incremental', directory); expect(result.status, result.stderr).toBe(0);
  expect(existsSync(join(directory, 'instrument.sql'))).toBe(true);
  expect(existsSync(join(directory, 'mapping.private.json'))).toBe(false);
  expect(existsSync(join(directory, 'grants.private.json'))).toBe(false);
});
