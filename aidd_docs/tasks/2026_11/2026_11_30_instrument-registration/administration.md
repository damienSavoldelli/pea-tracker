# Supervised incremental registration

## Scope and authority

This is an offline preparation procedure followed by a separately authorized
administrative import. It is not a public admin API, MCP capability, financial
approval or permission to trade. No brokerage order is placed. Production and
OWASP worktrees remain unchanged. No new migration or financial Worker deployment
is needed for registration; the existing schema accepts additive instruments.

Use only the official Wrangler CLI for any later administrative operation. Do
not extract credentials, use a synthetic principal against production, or reopen
old OAuth PoCs. The script's operator label scopes the catalogue receipt; it is
not an authentication mechanism. The actual import requires existing administrator
rights and the owner's explicit operation-specific approval.

## Prepare a separate private generation

Create an owner-only directory below `.wrangler/catalogue-additions/<operation>`
(mode 0700, non-symlink). Place `catalogue.private.json` there (0600), containing:

- `instrument_id`: one fixed UUIDv4, never regenerated on retry;
- `instrument`: the existing createInstrumentSchema metadata;
- `created_at`: fixed UTC recording timestamp;
- `idempotency_key`: stable, new operation-scoped key;
- optional `mapping`: existing explicit Yahoo mapping, only if independently qualified.

ISIN is mandatory for this supervised incremental path. Verify public identity,
listing, currency and price unit before creation. ISIN checksum validation alone
is not identity qualification. Only name and active status can later be updated;
ISIN, kind, currency, unit, MIC, provider symbol and creation time are immutable.

`mapping` may be omitted: no supplier request, observation, ingestion grant or
opening position is required to reference an instrument. `provider_symbol` may
remain null when not established. A later independently qualified collector mapping
can reference the same UUID; it does not mutate the immutable catalogue symbol.
Prefer establishing that symbol up front when evidence is already available.

Run from the dedicated maintenance worktree:

```sh
node scripts/catalogue-prepare.mjs --incremental .wrangler/catalogue-additions/<operation>
```

The existing locked Node/Python tooling is required only when used; no installation
is implied. Metadata-only preparation does not invoke Python. With a mapping, the
existing Python parser validates that single mapping; this does not qualify Yahoo
rights, actual metadata or the complete live mapping set.

The CLI validates private directory/file ownership and permissions, refuses symlinks
and existing outputs, and writes exclusive-create 0600 files. Do not reuse or delete
historical bootstrap output to make preparation succeed. A partial generation must
be reviewed and replaced by a fresh operation directory, retaining the same intended
UUID/key/timestamp for a retry. Outputs never belong in Git or public logs.

`instrument.sql` contains preconditions, the original repository's inserts and
postconditions. Incremental mode deliberately provides no unguarded native-batch
artifact. With no mapping, there are no mapping/grant outputs. With a mapping,
those outputs are **one-instrument additions**, never replacements for the current
private lists. Merge and validate the complete lists before any future activation.
Keep explicit disjoint groups of at most 20 Yahoo instrument IDs.

## Preconditions before a separately approved import

1. Identify the exact account, environment and database through official tooling;
   check the existing schema/migration level without replaying bootstrap migrations.
2. Stop concurrent catalogue administration, take the approved encrypted backup
   and recovery checkpoint, and capture private pre-import catalogue/outcome state.
   Do not pause financial writes or collection automatically: coordinate only the
   maintenance needed for the specifically approved operation.
3. Inspect existing UUID, ISIN and receipt for the intended key. An existing
   instrument must be reused rather than duplicated. A changed intent under an
   old key is a conflict, never an instruction to repair or replace its receipt.
4. Review the generated SQL; it contains no UPDATE, DELETE, schema mutation or
   financial-table operation. Import **the entire file**, never individual inserts.

Illustrative command only; substitute a reviewed private config and target after
explicit administrative authorization:

```sh
node node_modules/wrangler/bin/wrangler.js d1 execute <DATABASE_BINDING> --config <PRIVATE_CONFIG> --env <ENVIRONMENT> --remote --file <PRIVATE_OPERATION_SQL>
```

Wrangler's SQL-file import runs the file transactionally. Do not add explicit
BEGIN/COMMIT, split the file, or use the SQL import execution summary as evidence
of the selected rows. A precondition failure intentionally raises a fixed malformed
JSON SQL error: stop and reconcile the exact key/identity/receipt privately.
Never edit the guard out. Invalid/duplicate ISIN or UUID aborts through existing
constraints. Prior matching receipts may replay after mutable metadata changes;
the original receipt is never replaced.

Sources: [official import guidance](https://developers.cloudflare.com/d1/best-practices/import-export-data/),
[Wrangler command reference](https://developers.cloudflare.com/workers/wrangler/commands/d1/).
Installed Wrangler 4.158.0 help and implementation were inspected locally.

## Verify and use the financial journey

After import, run separately authorized read-only queries through Wrangler and
compare with the private pre-import state: one expected addition/receipt for a new
key, or zero additions for an identical replay; every pre-existing instrument and
receipt unchanged. Verify the canonical input, original snapshot, UUID and immutable
metadata, not only row counts. Confirm no financial-table change. If a comparison
fails, stop before using the instrument; do not delete rows or replay another key.

The SQL guards have been checked on SQLite in memory. Native D1 execution of the
new guarded file remains a separate qualification gate; no D1 write is authorized
by this document or the local maintenance work.

Discover the new UUID with the existing `list_instruments`/`get_instrument`, then
use the existing real financial preparation and independent browser approval before
confirmation. Preserve exact amount/fees/quantity, provenance and date from the
actual broker confirmation. The entry records an already executed operation,
not an order. Missing quotations do not block recording; valuation remains explicitly
unavailable/partial until a qualified quote exists. No invented opening position,
historical trade, price or artificial acceptance transaction is permitted.

## Public identity check requested for bioMérieux

Public issuer information and Euronext identify the stock as ISIN `FR0013280286`,
Euronext Paris `XPAR`, local code `BIM`. These are public reference metadata,
not a claim about any owner's holdings. Check currency/unit against the exact
listing before preparing private input; a Reuters code is not a verified Yahoo
mapping. No Yahoo observation or private financial input was obtained here.

Sources checked 30 November 2026: [issuer, French share information](https://www.biomerieux.com/corp/fr/investisseurs/actions-dividendes-structure-du-capital.html)
and [Euronext listing](https://live.euronext.com/en/product/equities/FR0013280286-XPAR).
The English issuer page has a different ISIN spelling; use independently agreeing
issuer French/Euronext evidence and the checksum rather than silently copying it.
No real registration or purchase is authorized or performed by this procedure.
