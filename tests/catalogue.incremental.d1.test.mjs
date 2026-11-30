import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join } from 'node:path';
import { writeFile } from 'node:fs/promises';
import { openLocalD1, projectRoot, assertLocalD1Config } from './helpers/d1-local.mjs';
import { prepareCatalogueAddition } from '../scripts/catalogue-preparation';
import { D1InstrumentRepository } from '../src/adapters/d1/instruments';
import { D1PortfolioRepository } from '../src/adapters/d1/portfolio';
import { InstrumentService } from '../src/application/instruments';
import { PortfolioService } from '../src/application/portfolio';

// Native workerd D1 with an ID-free remote:false fixture. Every row is synthetic.
// This new qualification exercises the official local SQL-file import, not db.exec
// or a hand-written SQLite transaction. Existing 95 acquired checks are not rerun.
const execute = promisify(execFile);
const at = '2026-11-30T12:00:00.000Z';
const operator = { subject: 'synthetic-native-admin', permissions: ['instruments:admin', 'portfolio:admin'] };
const id = suffix => `00000000-0000-4000-8000-${String(suffix).padStart(12, '0')}`;
const input = () => ({ instrument_id: id(3), created_at: at, idempotency_key: 'synthetic-native-addition',
  instrument: { name: "Synthetic native operator's stock é", kind: 'stock', isin: 'FR0000120321',
    quote_currency: 'EUR', price_unit: 'currency_unit', exchange_mic: 'XPAR', provider_symbol: null, active: true } });
let local;
afterEach(async () => { await local?.cleanup(); });

async function snapshot() {
  const tables = (await local.db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY name").all()).results.map(row => row.name);
  expect(tables.every(name => /^[a-zA-Z0-9_]+$/.test(name))).toBe(true);
  const results = await local.db.batch(tables.map(name => local.db.prepare(`SELECT * FROM "${name}"`)));
  const rows = Object.fromEntries(tables.map((name, index) => [name, results[index].results.map(row => JSON.stringify(row)).sort()]));
  const schema = (await local.db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' ORDER BY type,name").all()).results;
  return { rows, schema };
}

async function importFile(sql) {
  await assertLocalD1Config();
  const directory = local.directory;
  const file = join(directory, 'synthetic-addition.sql');
  await writeFile(file, sql, { mode: 0o600 });
  await local.dispose();
  let result;
  try {
    result = await execute(process.execPath, [join(projectRoot, 'node_modules/wrangler/bin/wrangler.js'),
      'd1', 'execute', 'pea-tracker-instruments-local', '--config', join(projectRoot, 'tests/fixtures/wrangler.d1-local.jsonc'),
      '--env=', '--local', '--persist-to', directory, '--file', file, '--json'], {
      cwd: projectRoot, timeout: 30000, maxBuffer: 1024 * 1024,
      env: { ...process.env, CI: 'true', WRANGLER_SEND_METRICS: 'false', WRANGLER_LOG_PATH: join(directory, 'wrangler.log') },
    });
    result = { ...result, code: 0 };
  } catch (error) { result = { code: error.code, stdout: error.stdout, stderr: error.stderr }; }
  finally { local = await openLocalD1({ directory, migrate: false }); }
  return result;
}

describe('native local D1 incremental administrative qualification', () => {
  beforeEach(async () => {
    local = await openLocalD1();
    const repository = new D1InstrumentRepository(local.db);
    let next = 1;
    const catalogue = new InstrumentService(repository, () => at, () => id(next++));
    for (const [index, isin] of ['FR0000120271', 'FR0000120578'].entries()) await catalogue.create(operator, {
      name: `Synthetic existing ${index}`, kind: 'stock', isin, quote_currency: 'EUR', price_unit: 'currency_unit',
    }, `synthetic-existing-${index}`);
    // Populated historical opening/positions/outcome prove more than preservation of empty tables.
    await new PortfolioService(new D1PortfolioRepository(local.db), repository, () => at).append(operator, {
      effective_at: '2026-11-20T12:00:00.000Z', cash: { currency: 'EUR', amount: '100' },
      provenance: { source: 'Synthetic native preservation fixture', reference: null }, correction_reason: null,
      positions: [{ instrument_id: id(1), quantity: '2', declared_pru: '3.12', currency: 'EUR',
        provenance: { source: 'Synthetic native preservation fixture', reference: null } }],
    }, 0, 'synthetic-opening');
  }, 30000);

  it('imports into a populated native database, preserves all old rows/schema, and replays across restarts', async () => {
    const before = await snapshot();
    expect(before.rows.instruments).toHaveLength(2); expect(before.rows.instrument_create_outcomes).toHaveLength(2);
    expect(before.rows.opening_revisions).toHaveLength(1); expect(before.rows.opening_positions).toHaveLength(1);
    const prepared = await prepareCatalogueAddition(input());
    expect(prepared.mapping).toEqual([]); expect(prepared.grants).toEqual([]);
    const first = await importFile(prepared.sql); expect(first.code, first.stderr).toBe(0);
    const after = await snapshot(); expect(after.schema).toEqual(before.schema);
    for (const [table, rows] of Object.entries(before.rows)) {
      if (['instruments', 'instrument_create_outcomes'].includes(table)) {
        expect(after.rows[table]).toHaveLength(rows.length + 1);
        expect(after.rows[table].filter(row => !row.includes(id(3)))).toEqual(rows);
      } else expect(after.rows[table]).toEqual(rows);
    }
    const record = await new D1InstrumentRepository(local.db).get(id(3));
    expect(record).toMatchObject({ name: input().instrument.name, isin: input().instrument.isin, version: 1 });
    const receipt = await local.db.prepare('SELECT * FROM instrument_create_outcomes WHERE instrument_id=?').bind(id(3)).first();
    expect(JSON.parse(receipt.original_instrument_json)).toEqual(record);
    expect(receipt.recorded_at).toBe(at); expect(receipt.canonical_version).toBe(1);
    expect((await local.db.prepare('PRAGMA foreign_key_check').all()).results).toEqual([]);
    const replay = await importFile(prepared.sql); expect(replay.code, replay.stderr).toBe(0);
    expect(await snapshot()).toEqual(after);
  }, 30000);

  it.each(['changed-input', 'changed-id', 'duplicate-isin', 'duplicate-id'])('rejects %s through the official native import without changing any row', async mode => {
    const original = input(); const accepted = await importFile((await prepareCatalogueAddition(original)).sql);
    expect(accepted.code, accepted.stderr).toBe(0); const before = await snapshot();
    const changed = structuredClone(original);
    if (mode === 'changed-input') changed.instrument.name = 'Synthetic conflicting metadata';
    if (mode === 'changed-id') changed.instrument_id = id(4);
    if (mode === 'duplicate-isin') { changed.instrument_id = id(4); changed.idempotency_key = 'synthetic-other-key'; }
    if (mode === 'duplicate-id') changed.idempotency_key = 'synthetic-other-key';
    const refused = await importFile((await prepareCatalogueAddition(changed)).sql);
    expect(refused.code).not.toBe(0); expect(await snapshot()).toEqual(before);
  }, 30000);

  it('preserves the original receipt when mutable current metadata changes before replay', async () => {
    const prepared = await prepareCatalogueAddition(input()); expect((await importFile(prepared.sql)).code).toBe(0);
    await new InstrumentService(new D1InstrumentRepository(local.db), () => '2026-11-30T12:01:00.000Z')
      .update(operator, id(3), { name: 'Synthetic renamed', active: false }, 1);
    const before = await snapshot(); expect((await importFile(prepared.sql)).code).toBe(0);
    expect(await snapshot()).toEqual(before);
  }, 30000);

  it('rejects an inconsistent existing receipt before any mutation', async () => {
    const prepared = await prepareCatalogueAddition(input()); expect((await importFile(prepared.sql)).code).toBe(0);
    // Deliberately corrupt this disposable synthetic fixture only.
    await local.db.exec('DROP TRIGGER instrument_create_outcomes_no_update;');
    await local.db.prepare('UPDATE instrument_create_outcomes SET canonical_input=? WHERE instrument_id=?').bind('{}', id(3)).run();
    const before = await snapshot(); expect((await importFile(prepared.sql)).code).not.toBe(0);
    expect(await snapshot()).toEqual(before);
  }, 30000);

  it('rolls back the new instrument when persisting its receipt fails', async () => {
    await local.db.exec("CREATE TRIGGER synthetic_receipt_failure BEFORE INSERT ON instrument_create_outcomes BEGIN SELECT RAISE(ABORT,'synthetic_receipt_failure'); END;");
    const before = await snapshot(); const result = await importFile((await prepareCatalogueAddition(input())).sql);
    expect(result.code).not.toBe(0); expect(await snapshot()).toEqual(before);
  }, 30000);

  it('rolls back the entire official SQL-file import on a failure after both inserts', async () => {
    const before = await snapshot(); const prepared = await prepareCatalogueAddition(input());
    const result = await importFile(prepared.sql + "\nSELECT json('synthetic_postcondition_failure');");
    expect(result.code).not.toBe(0); expect(await snapshot()).toEqual(before);
  }, 30000);
});
