import { z } from 'zod';
import { InstrumentService } from '../src/application/instruments';
import { D1InstrumentRepository } from '../src/adapters/d1/instruments';
import { createInstrumentSchema, instrumentIdSchema } from '../src/domain/instruments';

/** Explicit provider metadata, also validated by the existing Python mapping parser. */
const mappingSchema = z.object({
  instrument_id: instrumentIdSchema, symbol: z.string().min(1), currency: z.string(), price_unit: z.string(),
  reported_currency: z.string(), exchange: z.string().min(1), timezone: z.string().min(1),
  quote_type: z.enum(['EQUITY', 'ETF']),
}).strict();
export const cataloguePreparationSchema = z.object({
  instrument_id: instrumentIdSchema,
  instrument: createInstrumentSchema,
  mapping: mappingSchema,
  created_at: z.string().datetime(),
  idempotency_key: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
}).strict().superRefine((input, context) => {
  const metadata = input.instrument;
  if (input.instrument_id !== input.mapping.instrument_id || metadata.provider_symbol !== input.mapping.symbol ||
      metadata.quote_currency !== input.mapping.currency || metadata.price_unit !== input.mapping.price_unit ||
      input.mapping.quote_type !== (metadata.kind === 'stock' ? 'EQUITY' : 'ETF') || metadata.exchange_mic === null || metadata.isin === null) {
    context.addIssue({ code: 'custom', message: 'Catalogue and provider mapping must describe the same explicit instrument' });
  }
});

export interface CatalogueStatement { sql: string; values: (string | number | null)[] }

/** Captures the existing repository's native batch without accessing any database.
 * @param input - Reviewed instrument metadata, fixed UUID, source mapping and stable creation key.
 * @returns A supervised SQL import and its parameterized native-batch equivalent.
 * @remarks The capture deliberately fails at batch submission; it never simulates successful persistence.
 * Provider rights, live metadata qualification and remote execution require separate approval.
 */
export async function prepareCatalogue(input: unknown) {
  return captureCatalogue(cataloguePreparationSchema.parse(input));
}

const catalogueAdditionSchema = z.object({
  instrument_id: instrumentIdSchema, instrument: createInstrumentSchema, mapping: mappingSchema.optional(),
  created_at: z.string().datetime(), idempotency_key: z.string().regex(/^[A-Za-z0-9_-]{1,128}$/),
}).strict();

async function captureCatalogue(value: z.output<typeof catalogueAdditionSchema>) {
  const statements: CatalogueStatement[] = [];
  let captured = false;
  const pending = new WeakMap<D1PreparedStatement, CatalogueStatement>();
  const unsupported = (): never => { throw new Error('Unsupported preparation operation'); };
  function statement(sql: string, values: (string | number | null)[]): D1PreparedStatement {
    const prepared: D1PreparedStatement = {
      bind(...bindings: unknown[]) {
        const checked = bindings.map(binding => {
          if (binding === null || typeof binding === 'string' || typeof binding === 'number' && Number.isFinite(binding)) return binding;
          return unsupported();
        });
        return statement(sql, checked);
      },
      first: unsupported, run: unsupported, all: unsupported, raw: unsupported,
    };
    pending.set(prepared, { sql, values });
    return prepared;
  }
  const db: D1Database = {
    prepare: sql => statement(sql, []),
    async batch(batch) {
      statements.push(...batch.map(prepared => pending.get(prepared) ?? unsupported()));
      captured = true;
      throw new Error('Preparation only: no database is connected');
    },
    exec: unsupported, withSession: unsupported, dump: unsupported,
  };
  const service = new InstrumentService(new D1InstrumentRepository(db), () => value.created_at, () => value.instrument_id);
  try {
    await service.create({ subject: 'operator:catalogue-bootstrap', permissions: ['instruments:admin'] }, value.instrument, value.idempotency_key);
    throw new Error('Unexpected successful preparation');
  } catch (error) {
    if (!captured || !(error instanceof Error) || error.message !== 'Instrument storage operation failed') throw error;
  }
  if (statements.length !== 3 || !statements[0]?.sql.startsWith('INSERT INTO instruments ') ||
      !statements[1]?.sql.startsWith('INSERT INTO instrument_create_outcomes ') || !statements[2]?.sql.startsWith('SELECT ')) {
    throw new Error('Unsupported instrument repository batch');
  }
  const literal = (item: string | number | null) => item === null ? 'NULL' : typeof item === 'number' ? String(item) : `'${item.replace(/'/g, "''")}'`;
  const sql = statements.map(statement => {
    let index = 0;
    const expanded = statement.sql.replace(/\?/g, () => {
      if (index >= statement.values.length) throw new Error('Missing SQL binding');
      return literal(statement.values[index++]!);
    });
    if (index !== statement.values.length) throw new Error('Unexpected SQL bindings');
    return expanded + ';';
  }).join('\n');
  return {
    statements, sql,
    mapping: value.mapping ? [value.mapping] : [],
    grants: value.mapping ? [{ provider: 'yahoo', instrument_ids: [value.instrument_id] }] : [],
    instrument_id: value.instrument_id,
  };
}

/** Add to a populated catalogue without changing any existing row or granting a runtime capability.
 * The guards run inside the same supervised SQL-file import as the captured batch.
 * They fail before inserts on a reused key with different input or an inconsistent receipt.
 */
export async function prepareCatalogueAddition(input: unknown) {
  const value = catalogueAdditionSchema.parse(input);
  if (value.mapping) cataloguePreparationSchema.parse(value);
  if (value.instrument.isin === null) throw new Error('An explicit verified ISIN is required for incremental registration');
  const prepared = await captureCatalogue(value);
  const literal = (text: string) => "'" + text.replace(/'/g, "''") + "'";
  const first = prepared.statements[1]!;
  const [subject, operation, key, canonical, id, original, recorded] = first.values;
  if (![subject, operation, key, canonical, id, original, recorded].every(item => typeof item === 'string'))
    throw new Error('Unsupported instrument receipt');
  const predicate = `r.subject = ${literal(String(subject))} AND r.operation = ${literal(String(operation))} AND r.idempotency_key = ${literal(String(key))}`;
  const identity = ['kind', 'isin', 'quote_currency', 'price_unit', 'exchange_mic', 'provider_symbol', 'created_at']
    .map(column => `i.${column} IS json_extract(r.original_instrument_json, '$.${column}')`).join(' AND ');
  const valid = `EXISTS (SELECT 1 FROM instrument_create_outcomes r JOIN instruments i ON i.id = r.instrument_id
    WHERE ${predicate} AND r.canonical_version = 1 AND r.canonical_input = ${literal(String(canonical))}
      AND r.instrument_id = ${literal(value.instrument_id)}
      AND json_extract(r.original_instrument_json, '$.id') = r.instrument_id
      AND json_extract(r.original_instrument_json, '$.version') = 1
      AND json_extract(r.original_instrument_json, '$.created_at') = r.recorded_at
      AND json_extract(r.original_instrument_json, '$.updated_at') = r.recorded_at
      AND json_remove(r.original_instrument_json, '$.id', '$.version', '$.created_at', '$.updated_at') = r.canonical_input
      AND ${identity})`;
  // CASE is lazy in SQLite: malformed JSON is evaluated only when the assertion fails.
  // No temporary table, trigger, UPDATE, DELETE or invented financial record is needed.
  const assert = (condition: string) => `SELECT CASE WHEN (${condition}) THEN 1 ELSE json('catalogue_precondition_failed') END;`;
  const preflight = assert(`NOT EXISTS (SELECT 1 FROM instrument_create_outcomes r WHERE ${predicate}) OR ${valid}`);
  const verify = `SELECT i.id, i.version, r.canonical_version FROM instruments i JOIN instrument_create_outcomes r ON r.instrument_id = i.id WHERE ${predicate};`;
  return { ...prepared,
    sql: [preflight, prepared.sql, assert(valid), verify].join('\n'),
  };
}
