// Bounded synthetic measurement only. Fresh Node process for each fixed profile.
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { mkdtemp, readFile, readdir, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openLocalD1 } from './d1-local.mjs';
import { d1Reader, inventory, differences, libsqlReader, integrity } from './b24-recovery.mjs';
import { exportTypedSql, qualifyTypedSql } from './b24-typed-transfer.mjs';
import { importPrivateSql } from './b24-transfer.mjs';

const days = Number(process.argv[2]);
assert([1, 5, 22].includes(days), 'Only fixed 1/5/22 weekday profiles permitted');
const budget = { transferMs: 90000, rssBytes: 1536 * 1024 ** 2, sqlBytes: 128 * 1024 ** 2 };
const started = performance.now();
const directory = await mkdtemp(join(tmpdir(), 'pea-b24-volume-'));
let local;
let target;
const phases = [];
const sample = name => {
  const memory = process.memoryUsage();
  phases.push({ name, rssBytes: memory.rss, heapUsedBytes: memory.heapUsed, externalBytes: memory.external });
};
const id = (prefix, index) => `${prefix}-0000-4000-8000-${String(index).padStart(12, '0')}`;
const instruments = Array.from({ length: 20 }, (_, i) => id('00000000', i + 1));
try {
  local = await openLocalD1();
  await local.db.batch(instruments.map((instrument, i) => local.db.prepare(`INSERT INTO instruments
    (id,name,kind,quote_currency,price_unit,active,version,created_at,updated_at)
    VALUES (?,?,'stock','EUR','currency_unit',1,1,'2026-11-30T00:00:00.000Z','2026-11-30T00:00:00.000Z')`)
    .bind(instrument, `Synthetic volume instrument ${i + 1}`)));
  await local.db.batch([
    local.db.prepare('CREATE TABLE synthetic_volume_canary(id INTEGER PRIMARY KEY, value, bytes BLOB, text_value TEXT)'),
    local.db.prepare("INSERT INTO synthetic_volume_canary VALUES (1,9223372036854775807,X'00FF',CAST(X'00C3A927' AS TEXT)),(2,-9223372036854775808,X'', '')"),
  ]);
  let date = new Date('2026-11-30T08:00:00.000Z');
  let cycle = 0;
  for (let day = 0; day < days; day++) {
    while ([0, 6].includes(date.getUTCDay())) date.setUTCDate(date.getUTCDate() + 1);
    for (let slot = 0; slot < 26; slot++, cycle++) {
      const fetchedAt = new Date(date.getTime() + slot * 30 * 60000).toISOString();
      const records = instruments.map((instrument, i) => ({
        id: id('10000000', cycle * 20 + i + 1), instrument_id: instrument,
        provider: 'synthetic', price_kind: 'last_trade', adjustment: 'unadjusted',
        fetched_at: fetchedAt, market_timestamp: fetchedAt, outcome: 'success',
        price: '9007199254740993.1200', currency: 'EUR', price_unit: 'currency_unit',
        session_date: fetchedAt.slice(0, 10), provider_delay_seconds: 900, error_code: null,
        provenance: { source: 'Synthetic volume qualification', reference: 'synthetic-observation' },
      }));
      // Real tables, indexes, constraints and immutable triggers; direct synthetic
      // seeding is outside the measured transfer, not a financial/domain test.
      const statements = records.map(record => local.db.prepare(`INSERT INTO quotation_observations
        (id,instrument_id,provider,price_kind,adjustment,fetched_at,market_timestamp,outcome,price,declaration_json,record_json)
        VALUES (?,?,'synthetic','last_trade','unadjusted',?,?,'success',?,?,?)`)
        .bind(record.id, record.instrument_id, fetchedAt, fetchedAt, record.price,
          JSON.stringify({ ...record, id: undefined }), JSON.stringify(record)));
      statements.push(local.db.prepare(`INSERT INTO quotation_batch_outcomes
        (subject,idempotency_key,canonical_input,original_outcome_json) VALUES ('synthetic-volume',?,?,?)`)
        .bind(`synthetic-cycle-${cycle}`, JSON.stringify({ observations: records.map(({ id: ignored, ...input }) => input) }),
          JSON.stringify({ observations: records })));
      await local.db.batch(statements);
    }
    date.setUTCDate(date.getUTCDate() + 1);
  }
  const counts = async reader => (await reader.read(`SELECT
    (SELECT COUNT(*) FROM instruments) instruments,
    (SELECT COUNT(*) FROM quotation_observations) observations,
    (SELECT COUNT(*) FROM quotation_batch_outcomes) receipts`))[0];
  const sourceReader = d1Reader(local.db);
  const sourceCounts = await counts(sourceReader);
  assert.deepEqual(sourceCounts, { instruments: 20, observations: 520 * days, receipts: 26 * days });
  // Logical UTF-8 bytes of the duplicated quote/receipt JSON, not database size.
  // D1's binding rejects page_count/page_size; no private persistence inspection.
  const logicalJsonBytes = (await sourceReader.read(`SELECT
    (SELECT SUM(length(CAST(declaration_json AS BLOB))+length(CAST(record_json AS BLOB))) FROM quotation_observations) +
    (SELECT SUM(length(CAST(canonical_input AS BLOB))+length(CAST(original_outcome_json AS BLOB))) FROM quotation_batch_outcomes)
    AS bytes`))[0].bytes;
  sample('seeded');
  const setupMs = performance.now() - started;
  const transferStart = performance.now();
  const timed = async (name, action) => {
    const begin = performance.now();
    const value = await action();
    timings[name] = performance.now() - begin;
    sample(name);
    return value;
  };
  const timings = {};
  const expected = await timed('sourceInventory', () => inventory(sourceReader));
  const artifact = join(directory, 'typed.sql');
  await timed('typedExport', () => exportTypedSql(sourceReader, expected, artifact));
  const sqlBytes = (await stat(artifact)).size;
  assert(sqlBytes <= budget.sqlBytes, 'SQL artifact budget exceeded');
  const qualified = await timed('qualifyImport', () => qualifyTypedSql(artifact, expected, join(directory, 'never-published.db')));
  assert.equal(qualified.compared, true);
  assert.equal(qualified.published, false);
  const transferMs = performance.now() - transferStart;
  // Independent direct reads in a separate import, excluded from transferMs.
  target = await importPrivateSql(await readFile(artifact, 'utf8'), join(directory, 'direct.db'));
  assert.deepEqual(await counts(libsqlReader(target)), sourceCounts);
  assert.deepEqual((await target.execute('SELECT CAST(value AS TEXT) value, hex(bytes) bytes, hex(text_value) text FROM synthetic_volume_canary ORDER BY id')).rows.map(r => [r.value, r.bytes, r.text]),
    [['9223372036854775807', '00FF', '00C3A927'], ['-9223372036854775808', '', '']]);
  const rows = (await target.execute(`SELECT COUNT(*) n FROM quotation_observations
    WHERE typeof(price)='text' AND price='9007199254740993.1200' AND json_extract(record_json,'$.price')=price`)).rows;
  assert.equal(rows[0].n, 520 * days);
  assert.deepEqual(await integrity(target), { integrity: 'ok', foreignKeys: [] });
  await assert.rejects(target.execute('DELETE FROM quotation_observations'), /immutable_quotation/);
  await timed('sourceRecheck', async () => assert.deepEqual(differences(expected, await inventory(sourceReader)), []));
  assert(!(await readdir(directory)).includes('never-published.db'));
  sample('verified');
  // Node reports process-lifetime maxRSS in KiB, also covering synchronous peaks.
  // This includes setup/extra verification; it excludes workerd/other processes.
  const peakRssBytes = process.resourceUsage().maxRSS * 1024;
  assert(transferMs <= budget.transferMs, 'Transfer time budget exceeded');
  assert(peakRssBytes <= budget.rssBytes, 'Node process RSS budget exceeded');
  console.log(JSON.stringify({ days, counts: sourceCounts, logicalJsonBytes, sqlBytes,
    setupMs, transferMs, timings, peakRssBytes, phases, budget,
    fidelity: 'exact-inventory-and-direct-reads', node: process.version,
    platform: process.platform, arch: process.arch }));
} finally {
  target?.close();
  await local?.cleanup();
  await rm(directory, { recursive: true, force: true });
}
