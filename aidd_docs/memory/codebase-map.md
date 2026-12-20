# Codebase Map

## B1 closure / B2 handoff — 20 December 2026

[Consolidated B1 results and B2 plan](../tasks/2026_12/2026_12_20_v2_2b-migration/plan.md)
record the owner-validated Turso direction, B2.1–B2.5 dependencies, residual risks
and bounded future Codex/AIDD organization. Roadmap, storage and A handoff point
to this current state. Earlier B1-unstarted entries are historical; no runtime,
migration, test, workflow or dependency is changed by this preparation.

## V2.2-A closed — 6 December 2026

Owner closure is recorded in [plan and concise B1 handoff](../tasks/2026_12/2026_12_06_v2_2a-feasibility/plan.md).
The same three artifacts remain authoritative; [orchestration](../tasks/2026_12/2026_12_06_v2_2a-feasibility/orchestration.md)
also carries the first-PR RETEX, and storage.md carries the updated B1 base.
Earlier pending-validation entries below are dated preparation snapshots.
No B1 measurement, runtime module or new workflow was delivered.

## V2.2-A scoping artifacts — 6 December 2026

- [Consolidated plan](../tasks/2026_12/2026_12_06_v2_2a-feasibility/plan.md): baseline,
  feasibility/status matrix, dependencies, provider and G1–G3 qualification gates.
- [Storage](../tasks/2026_12/2026_12_06_v2_2a-feasibility/storage.md): immutable
  observations/receipts, sizing formulas, future read-only protocol and B1 mission.
- [Development orchestration](../tasks/2026_12/2026_12_06_v2_2a-feasibility/orchestration.md):
  native/SDK/AIDD inspection, mission contract and proposed synthetic experiment.
- Documentation only, pending owner validation; no V2.2 runtime module or framework.
- Development-orchestration scoping also includes proposed PR/reviewer/integrator
  roles, SHA-bound evidence and a known-defect synthetic review comparison;
  no GitHub configuration or remote PR change, no extra dependency for B1.

## Current delivery entry points — 6 December 2026

V2.0.1 is integrated in V2.1.0 source `2bcb89d71393f0d83c1354f8a14d448bb11f8717` (published 30 November).
Financial Worker `8824c868-d8a6-409e-8507-fe8f89115d69` is deployed at 100%; only the three qualified MCP
description adapters change runtime behavior. All bindings/runtime settings are
preserved. Ping, discovered-portfolio reads and anonymous 401 pass. Stored values
and warnings remain stable; evaluation clock/Dietz timing differences are explicit.
Owner-confirmed ChatGPT refresh does not resolve this session's cached descriptions:
fresh-client wording visibility remains unverified. Final hosted CI 15/15 and
typecheck reused; no old campaign rerun. F1 deferred, not developed or tested.
[Production evidence/rollback](../releases/v2.1.0-validation.md),
[current sequencing and decisions](../roadmap.md),
[supervised engineering handoff](../tasks/2026_11/2026_11_27_v2_1a-mcp-security/retex.md).
Dated pending statements below remain historical, not instructions to repeat delivery.

## V2.2 documentary scope — 6 December 2026

[Roadmap A–G3 and development-orchestration axis](../roadmap.md) hold the planned
scope, provider decisions, Portfolio Review/Portfolio Intelligence Agent studies,
technology watch and future A outputs. No V2.2 source module, skill/plugin,
workflow, framework, worktree or implementation artifact is created by this update.
Use the existing map below to scope later feasibility work; do not infer a new
runtime path or administration permission from a roadmap entry.

## V2.1 security artifacts — 30 November 2026

- `src/adapters/mcp/{financial-tools,portfolio-reads,portfolio-financial}.ts`:
  static descriptions distinguish untrusted text from authority; no schema/value change.
- `tests/mcp-context-contracts.test.ts`: six synthetic SDK context/catalogue checks.
- `tests/mcp-security-boundaries.test.ts`: B disclosure and permission boundaries.
- `.github/workflows/mcp-security-validation.yml`, `tests/mcp-security-ci.test.mjs`:
  bounded V2.1 workflow and exact policy; E candidate selects B/C/SDK explicitly.
- [E report](../tasks/2026_11/2026_11_27_v2_1a-mcp-security/E/report.md),
  [field inventory](../tasks/2026_11/2026_11_27_v2_1a-mcp-security/C/field-purpose.md),
  [release draft](../releases/v2.1.0.md), [delivery](../releases/v2.1.0-delivery.md).
- No `security-events.ts` or per-tool emitter was added: F1 is deferred.
  Final source delivery inherits V2.0.1 `7dbb429` and main's guide unchanged.

## V2.0.1 production administration — 30 November 2026

Identity-only instrument registration completed after fresh verified encrypted
backup and owner-confirmed independent custody. Existing data/receipts preserved;
no Worker deployment, secret/configuration change, purchase or new collection.
[Evidence](../releases/v2.0.1-production-validation.md). Pilot V2.1 should integrate
v2.0.1 tagged source while preserving its OWASP changes.

## V2.0.1 local incremental registration — 30 November 2026

The maintenance branch adds guarded offline catalogue additions and a metadata-only
path, without a runtime admin surface, MCP change or migration. Populated-catalogue
and approved synthetic V2 purchase checks use Memory/SQLite in memory. Final native
isolated D1 SQL-file qualification also passed (nine new cases); real operations
remain separately gated. See the [native proof](../tasks/2026_11/2026_11_30_instrument-registration/native-d1.md),
[maintenance plan](../tasks/2026_11/2026_11_30_instrument-registration/plan.md) and
[administrative procedure](../tasks/2026_11/2026_11_30_instrument-registration/administration.md).
Python mapping/delivery now share a technical ceiling of 24; 21 admission requires
real storage/provider/runtime qualification. No cadence/grant/backend change. See
[capacity and exact headroom condition](../tasks/2026_11/2026_11_30_instrument-registration/capacity.md).

## V2.0.0 delivery artifacts — 25 November 2026

`LICENSE`, `LICENSING.md`, `THIRD_PARTY_NOTICES.md` and `licenses/` define the
source-available license transition and preserved upstream/MIT rights.
[Prepared delivery](../releases/v2.0.0-delivery.md),
[English draft notes](../releases/v2.0.0.md) and [RETEX](../releases/v2.0.0-retex.md)
record the pending operational gates; none is a deployed change.

## V2.0 integration branch — 25 November 2026

Separate `integration/v2.0` combines V1.1.5 and A–E locally. Registry discovery
replaces singleton registration only when present; legacy discovery and independent
browser approval remain. TypeScript and 85 distinct targeted synthetic local cases
passed. Isolated Linux Actions passed 118 TypeScript and 91 Python checks, plus
TypeScript compilation. Yahoo stays primary,
EODHD observation only, default cadence 30 minutes; no production change.
[Commands, revisions, validation limits and later rollout gates](../tasks/2026_11/2026_11_25_v2-integration/evidence.md).

## V1.1.5 discovery — deployed, 24 November 2026

`FinancialMcpService.listPortfolios` and `registerFinancialTools` expose one
owner-authorized `list_portfolios` without a registry or migration. Query/envelope
match V2.0B; entry metadata is deliberately limited to `id`, `kind`, `status`.
Current/journal/preparation descriptions use `data[].id`, never `opening_state.id`.
The future V2 registry registration must replace this singleton registration.
Source `254c731`, Worker version `d4acd260-8532-43da-9ead-5320ab006725`.
Bindings/runtime match V1.1.4. The owner confirmed hosted discovery → current
state → valuation on 24 November around 20:05 Europe/Paris after catalogue refresh;
the discoverability incident is closed. Refresh the connector catalogue after
tool additions/changes before acceptance. See [evidence and RETEX](../releases/v1.1.5.md).

- V2.0-D local finalization: `provider_observation.py` composes transport/parser/D2/D6;
  `provider_observe.py` is an offline-only private capture CLI; `provider_quota.py`
  supplies the quota port and local persistent 18-unit campaign adapter;
  `eodhd_reference.py` qualifies exact identity plus independent venue evidence.
  Only offline CLI/tests import the composition; active workflows are unchanged.
  [Evidence, D/E split and remaining gates](../tasks/2026_11/2026_11_21_eodhd-http/finalization.md).

- Local V2.0-D6: `collector/pea_collector/provider_shadow.py`, pure selection,
  Free-budget proposals and coverage planning over existing D2 mappings/observations;
  now reused by the isolated observation composition and tests. No active collector
  or REST/MCP wiring. [Scope and evidence](../tasks/2026_11/2026_11_21_eodhd-http/shadow-selection.md).

- Local V2.0-E: `collector/experiments/yahoo_session_capture.py` (opt-in bounded
  campaign and offline report, no ingestion), `collector/tests/test_yahoo_session_capture.py`
  (new qualification cases), `tests/collector-storage-sizing.test.ts` (native
  local D1 synthetic sizing). Earlier E1/E2 experiments remain offline/unchanged.
  D's `provider_shadow.py`, `provider_quota.py`, `provider_observation.py`,
  `provider_observe.py`, `eodhd_response.py`, `eodhd_reference.py` are restored
  exactly from its accepted commit; no duplicate provider implementation.
  [Current implementation and bounded closure](../tasks/2026_11/2026_11_24_collector-finalization/plan.md);
  [25 November live sample and residual obligations](../tasks/2026_11/2026_11_24_collector-finalization/retex.md).

- Local V2.0-C: `src/application/portfolio-context.ts` (shared B/C resolution),
  `portfolio-financial.ts` (V2 routing), `src/adapters/mcp/portfolio-financial.ts`,
  versioned proposal union and existing financial service/approval adapters.
  Browser dispatch/identity: `src/financial-app.ts`, `src/adapters/rest/financial-confirmation.ts`.
  Migration 0009 extends journal anchors and active-status SQL guards.
  Tests: `portfolio-financial{,.worker}.test.ts`, `portfolio-writes-migration.test.ts`.
  [Decisions and evidence](../tasks/2026_11/2026_11_21_portfolio-writes/plan.md).

- Local V2.0-B: `src/application/portfolio-reads.ts`,
  `src/adapters/{rest,mcp}/portfolio-reads.ts`; optional Hono/MCP wiring and financial
  entrypoint injection. Contract: `aidd_docs/api/portfolio-reads.openapi.json`.
  Tests: `tests/portfolio-reads.test.ts` plus targeted existing Worker/financial
  compatibility checks. [Evidence and boundaries](../tasks/2026_11/2026_11_21_portfolio-reads/plan.md).

- Local V2.0-A: `src/{domain,ports,application,adapters/d1}/portfolio-registry.ts`,
  additive `migrations/0008_portfolio_registry.sql`. Independent openings are
  immutable snapshots in registry rows; historical references stay in old tables.
  No entrypoint imports the new service. Tests: `portfolio-registry.test.ts`,
  `portfolio-registry-migration.test.ts` and existing targeted migration/MCP checks.
  [Scope, evidence and remaining integration](../tasks/2026_11/2026_11_21_portfolio-registry/plan.md).

## V1.1 foundation and corrections — reviewed 2026-11-24

[Release](../releases/v1.1.0.md) and [validation/RETEX](../releases/v1.1.0-validation.md)
define the foundation and acceptance limits. The [v1.1.4 corrections](../releases/v1.1.4.md)
add a separate browser relay (`src/entrypoints/financial-approval-relay.ts`), exact
known-pair MCP admission and native-form Origin preservation. The owner reported
the first real nominal approved write and rereads; production replay and failure
recovery remain unvalidated.

- Broker market-value reference, economic gain and estimated Modified Dietz:
  `src/domain/performance.ts`, `src/application/valuation.ts` and the existing
  financial entrypoint. Current projections use the separate 20 November
  operational opening; historical V1 reads remain unchanged.
- Partial venue calendar: `src/adapters/calendar/market-calendar.ts` accepts explicit
  closure-only assignments for 19 XPAR instruments alongside individual profiles.
  No individual mode is inferred; intraday/ALXP remain unknown. Closing monitoring
  at 20:09 Paris was observed successful on 20 November.
- The 18 MCP tools comprise 11 reads/diagnostics, six preparations and one confirmation;
  exact-intent browser approval remains a separately authorized channel. Financial
  OpenAPI: [transactions.openapi.json](../api/transactions.openapi.json).

- Current financial entrypoint: `src/entrypoints/access-financial.ts`; operational
  opening: `src/domain/operational-opening.ts`, `src/ports/operational-opening.ts`,
  `src/adapters/d1/operational-opening.ts`, migration 0007 and the local-only broker
  preparation script. Historical/current service selection is separate.
  [Operational-reference deployment](../tasks/2026_11/2026_11_21_operational-start/production.md)
  records that stage; consolidated release evidence above supersedes older inactive claims.

- Financial MCP: `src/application/financial-mcp.ts`,
  `src/adapters/mcp/financial-tools.ts`, `src/domain/financial-proposal.ts`,
  `src/ports/financial-approval.ts`, Memory/D1 approval adapters and applied
  migration `0006_financial_approvals.sql`. Browser form:
  `src/adapters/rest/financial-confirmation.ts`; exact-owner/two-AUD policy:
  `src/adapters/auth/financial-access.ts`. Active same-Worker entrypoint
  `src/entrypoints/access-financial.ts` reuses journal/projected services and V1 reads.
  [Initial local evidence](../tasks/2026_11/2026_11_21_financial-mcp/plan.md);
  [current security contract](../tasks/2026_11/2026_11_21_financial-mcp/contract.md).

The following dated checkpoint preserves earlier local-only and unavailable-state
claims; it does not describe the published V1.1.0 baseline above.

## Local V1.1 financial journal — 2026-11-19

- Flows/monetary gain: `src/domain/performance.ts`, `tests/performance.test.ts`; external-flow summaries, evidenced market-reference checks and conditional economic gain. `PortfolioService.currentSnapshot` shares one captured state/events internally; `ValuationService` accepts an optional trusted snapshot, with no public setter or real reference activated. Existing DTOs enriched locally; [reference gap/evidence](../tasks/2026_11/2026_11_19_financial-journal/performance.md).

- Gains: `src/domain/fractions.ts` shares exact arithmetic/representation; `cost-basis.ts` exposes `projectFinancialState` for costs/realized gains, with cost-only compatibility wrapper. `src/domain/gains.ts` derives unrealized gains from existing market values. Portfolio/valuation current reads and OpenAPI/MCP enriched; `tests/gains.test.ts`, cost and projected-read suites provide [local evidence](../tasks/2026_11/2026_11_19_financial-journal/phase-6.md). No journal/D1 schema change or global-return engine.

- Dividends: transaction variant and optional attribution in the existing domain/service; `src/domain/dividends.ts` computes exact recorded-cash summaries for `PortfolioService.current`/`ValuationService.current`. Cost replay recognizes cash-only income/counterposts without changing PRU. `tests/transactions.dividends.test.ts`, extended projected-read/OpenAPI/MCP coverage. [Contract/evidence](../tasks/2026_11/2026_11_19_financial-journal/dividends.md).

- Explicit fee increment: optional `fees` in the transaction domain, cash/net validation, cost capitalization and policy/provenance v2 in `cost-basis.ts`; unchanged repositories/D1 schema. `tests/transactions.fees.test.ts` and extended projected-read tests cover actual declared fees, legacy receipts and isolation. [Current convention](../tasks/2026_11/2026_11_19_financial-journal/fees.md).

- 20 November cost increment: `src/domain/cost-basis.ts`, `tests/cost-basis.test.ts`; exact declared-opening/transaction cost replay, weighted-average PRU, fraction/rounded-decimal outputs and counterpost conflicts. Projected services attach costs; historical V1 and persisted journal outcomes stay unchanged. [Rules and evidence](../tasks/2026_11/2026_11_19_financial-journal/cost-basis.md).

- Projected reads: `PortfolioService.current`, `ValuationService.current`, `src/adapters/rest/current-portfolio.ts`, optional additions in `src/adapters/mcp/handler.ts`/`src/app.ts`; no production entrypoint activation. `tests/portfolio-journal-read.test.ts` covers current vs historical responses, pinned journal state and REST/MCP compatibility. See [phase 2](../tasks/2026_11/2026_11_19_financial-journal/phase-2.md).

- `src/domain/transactions.ts`, `src/application/transactions.ts`, `src/ports/transactions.ts`: exact movements, immutable opening anchor, explicit portfolio identity/owner, permissions and idempotent commands.
- `src/adapters/{memory,d1}/transactions.ts`, additive `migrations/0005_transactions.sql`: isolated append-only journal and durable outcomes; no production migration authorized.
- `src/transaction-app.ts`, `aidd_docs/api/transactions.openapi.json`: opt-in REST composition, never mounted by production entrypoints or MCP. Tests: `tests/transactions{,.d1}.test.ts`.
- [Contract and limits](../tasks/2026_11/2026_11_19_financial-journal/contract.md); [calendar assignment evidence](../tasks/2026_11/2026_11_14_market-calendar/finalization-2026-11-19.md).

Release reference: [V1.1 acceptance and RETEX](../releases/v1.1.0-validation.md); [V1 acceptance](../releases/v1.0.0-validation.md) preserves history. Earlier slice descriptions below are historical.

- Scheduler: `src/entrypoints/scheduler.ts`, `src/scheduling/github-dispatch.ts`, `wrangler.scheduler.jsonc`; durable receipts, no financial D1 binding.
- Dispatch-only workflows: `.github/workflows/quotation-collector.yml`, `.github/workflows/quotation-monitor.yml`.
- Monitoring: `collector/pea_collector/monitor.py`; closing check at 20:09 Paris verifies final due slots across DST and supported cadences.
- Current authentication policy: `src/adapters/auth/access-jwt.ts`, `access-service-authenticator.ts`.

## Areas

- [INSTALL.md](../INSTALL.md): current architecture, implementation boundaries and evidence gaps; [roadmap](../roadmap.md): future scope, not a feasibility approval.
- [Root README](../../README.md): product/current V1 summary; [AIDD index](../README.md): context conventions.
- [Financial backend design proposal](../tasks/2026_11/2026_11_06_financial-backend/design.md): historical proposal, not current implementation status or blanket approval.
- [Approved financial backend PRD](../tasks/2026_11/2026_11_08-financial-backend-prd.md): original 2026-11-08 baseline plus dated current-scope supplement; financial conventions remain explicitly open.
- [Financial Instruments plan](../tasks/2026_11/2026_11_08_financial-instruments/plan.md) and [contract](../tasks/2026_11/2026_11_08_financial-instruments/contract.md): implemented synthetic catalog slice, memory repository boundaries and test criteria.
- [OpenAPI contract](../api/openapi.json): diagnostic, instrument, opening-state/position, quotation and valuation contracts; read/admin/ingestion operations have separate compositions and permissions. Inclusion in OpenAPI does not imply exposure by the financial reader. Offline official schema snapshot under api/schemas supports validator tests.
- [D1 plan](../tasks/2026_11/2026_11_08_d1-instruments/plan.md) and implementation record: local-native persistence, atomicity, migration and restart evidence.
- This memory bank: durable project context; internal/external notes are read on demand.
- Root AGENTS.md: shared assistant instructions; CLAUDE.md imports them for Claude Code.
- Root .codex/config.toml: workspace-write sandbox, on-request approvals and restricted network access.

## Entry points

- 2026-11-14: `src/entrypoints/access-read.ts` is a separate, closed-by-default
  owner-only native D1 REST/MCP financial reader: catalogue, quotation status/history,
  and explicitly enabled opening-state/position/valuation reads. No mutation route
  is exposed. Real reads have prior ChatGPT evidence; deployment status belongs in
  the [V1 runbook](../tasks/2026_11/2026_11_14_live-quotations-read/runbook.md).
  Existing DEV/PoC/ingestion entrypoints remain separate. `scripts/catalogue-preparation.ts` captures the existing instrument
  service/repository batch for a reviewed one-instrument bootstrap; its CLI creates
  ignored private mapping/grant/SQL artifacts only. See [local evidence and separately
  authorized runbook](../tasks/2026_11/2026_11_14_live-quotations-read/plan.md).

- Ingestion budget: `InstrumentRepository.getMany` is implemented by Memory/native D1. `QuotationService.ingest` deduplicates authorized instrument IDs before one grouped read; the existing atomic quote batch adds one D1 call. Local max-lot tests measure two binding calls for 50 observations, including replay, without changing REST limits or financial rules.

- Machine ingestion: `src/adapters/auth/access-jwt.ts` shares cryptographic verification between the MCP owner adapter and `access-service-authenticator.ts`; signed service IDs map only to ingestion. `src/entrypoints/access-collector.ts` composes the batch-only Worker with existing native D1 repositories. Its isolated local fixture is `tests/fixtures/wrangler.access-collector-local.jsonc`; private remote configuration is separate. Python Service Auth headers and the live workflow use dedicated credentials. `tests/access-collector.worker.test.ts` covers Python→synthetic edge→Hono/local D1, idempotency, denial and absent routes. The [historical contract](../tasks/2026_11/2026_11_11_remote-ingestion/contract.md) preserves local evidence; the current V1 runbook records subsequent operational status.

- Collector slice: `collector/pea_collector/` separates yfinance retrieval, strict mapping/normalization, HTTPS machine ingestion, private replay journals, CLI, cadence/monitor and fixed local check/qualification launchers. `collector/uv.lock` pins Python dependencies; `collector/tests/` uses synthetic fixtures and denies external network. Optional `src/collector-app.ts` reuses existing JWT machine policies; quotation adapter `ingestionOnly` leaves read routes absent. Four `tests/collector.http.test.ts` cases launch Python against Memory/local D1 Hono. Two `.github/workflows/quotation-*.yml` files support dispatch and published weekday schedules with main-only guards. The first complete scheduled cycle remains to confirm; see the [collector guide](../../collector/README.md). The [historical contract](../tasks/2026_11/2026_11_11_collector/contract.md) retains its original inactive-workflow evidence.

- Valuation slice: `src/domain/valuation.ts` supplies exact finite decimal products/sums and half-even EUR display; `src/application/valuation.ts` reuses PortfolioService and QuotationService over existing Memory/native D1 ports. Optional REST `/api/v1/portfolio/valuation` and read-only MCP `get_portfolio_valuation` expose input provenance, warnings and partial/complete coverage. No new migration, persisted snapshot, FX or gain calculation. [Contract](../tasks/2026_11/2026_11_11_valuation/contract.md) includes the guarded local HTTP setup; three `tests/valuation.*.test.ts` suites cover arithmetic, both persistence adapters, HTTP and official SDK.

- Quotation slice: `src/domain/quotations.ts`, `src/application/quotations.ts`, `src/ports/quotations.ts`, Memory/D1/REST adapters and `0004_quotations.sql` store provider declarations and failure outcomes. History/status services and two read-only MCP tools are composed by the financial reader; ingestion has independent subject/provider/instrument grants. The [contract](../tasks/2026_11/2026_11_11_quotations/contract.md) defines timestamps/freshness and preserves the initial synthetic scope; later collector/valuation integration is separate evidence. Deployed calendar context remains unknown; the optional local adapter is described below.

- Bounded calendar: `src/adapters/calendar/market-calendar.ts` resolves the generated local reference; `scripts/generate-market-calendar.py` renews it from reviewed `profiles.json` without dependencies beyond Python's standard library. `access-read.ts` accepts optional private `MARKET_CALENDAR_ASSIGNMENTS`; QuotationService passes the instrument already read to its callback. No new repository call or public contract. See [admission, configuration and exclusions](../tasks/2026_11/2026_11_14_market-calendar/reference-validation.md) before assigning a profile or renewing coverage; generation alone does not establish an unreviewed year.

- Opening-state/position slice: `src/domain/portfolio.ts`, `src/application/portfolio.ts`, `src/ports/portfolio.ts` and `src/adapters/{memory,d1,rest}/portfolio.ts`; `migrations/0003_opening_portfolio.sql` adds complete immutable revisions and durable outcomes. REST/read-only MCP are explicitly injected into the financial reader when enabled; administration stays absent there. See [contract and local setup](../tasks/2026_11/2026_11_10_opening-positions/contract.md); portfolio contract/HTTP/restart suites cover Memory and native local D1. Global revision selection/sequence is a constraint for future portfolio identity, not an implemented multi-portfolio model.

- `src/index.ts` exports the diagnostic-only app from `src/app.ts`. That factory optionally mounts instruments only with explicit service/auth dependencies. `src/adapters/rest/health.ts` and `src/adapters/mcp/handler.ts` independently expose diagnostics from `src/diagnostics.ts`.
- `src/domain/instruments.ts`, `src/application/{instruments,authorization,errors}.ts`, `src/ports/instruments.ts` and `src/adapters/{rest,memory}/instruments.ts` implement metadata, policies, shared services, bounded REST and per-app memory persistence.
- `scripts/dev-instruments.mjs` launches the loopback fixture from `tests/helpers/instruments-http-server.mjs`; fixed synthetic roles are outside deployment source. Instrument unit/repository/HTTP/network/contract/regression tests live in `tests/instruments.*.test.ts`.
- `tests/worker.test.ts` exercises the app with the official MCP client and raw HTTP requests. `package.json` defines checks and local development; `wrangler.jsonc` has no resource bindings.
- `src/adapters/d1/instruments.ts` implements the unchanged repository port through the native D1 binding; generated `worker-configuration.d.ts` provides native types. `migrations/0001_instruments.sql` defines catalog constraints/indexes; `0002_instrument_create_outcomes.sql` stores immutable original replay outcomes.
- `tests/fixtures/wrangler.d1-local.jsonc`, `tests/helpers/d1-local.mjs` and `scripts/dev-instruments-d1.mjs` provide ID-free local-only state and guarded HTTP composition; the owned runtime child handles awaited shutdown independently of terminal signals. Shared repository/HTTP suites cover both adapters, with additional migration/integrity/runtime/process-restart tests.
- Four migrations exist; there is no transaction/cash-event/dividend/performance persistence or stored valuation snapshot. Existing quotation history is not OHLCV. Future scope and feasibility questions belong in the roadmap/PRD, not this code map.
- Root Dockerfile, compose.yaml and .dockerignore provide optional local development; scripts/smoke-mcp.mjs verifies REST and the real MCP protocol over loopback HTTP.
