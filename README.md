# PEA Tracker

## License

From the licensing revision prepared for V2.0.0, project-owned additions and changes
use [PolyForm Noncommercial 1.0.0](LICENSE) (`PolyForm-Noncommercial-1.0.0`).
This public repository is **source-available**, not OSI open source. Previously
granted MIT rights remain valid, including published V2 branches. See
[licensing scope](LICENSING.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

## V2.0.1 — administrative referencing accepted

V2.0.1 adds supervised incremental instrument registration and a bounded collector
ceiling of 24. BioMérieux was referenced on 30 November after verified backup;
existing data was preserved. No Worker redeployment, purchase or added-instrument
collection occurred. Collection above 20 remains conditional; cadence stays 30 minutes.
See [release notes](aidd_docs/releases/v2.0.1.md) and
[production evidence](aidd_docs/releases/v2.0.1-production-validation.md).

## V2.0.0 — production accepted

V2.0 integrates V1.1.5 and A–E: an owner-scoped portfolio registry, versioned REST
reads, MCP discovery/state/valuation and separate real/simulated journal circuits.
Existing financial data was preserved through remote migrations 0008 then 0009.
Authenticated REST and refreshed MCP state were accepted by the owner; nominal
writes and ingestion are restored. Yahoo stays primary, EODHD observation only,
and collection stays at 30 minutes. No transaction was created to test delivery.

Linux integration evidence remains 118 TypeScript and 91 Python checks, plus
TypeScript compilation. The first ordinary collection after resumption awaits its
next scheduled window. See [release notes](aidd_docs/releases/v2.0.0.md) and
[production evidence and limits](aidd_docs/releases/v2.0.0-production-validation.md).

## V2.1.0 — financial Worker deployed

Source published on 30 November 2026; financial Worker deployed on 6 December.
MCP descriptions mark names, provenance and correction text as untrusted data,
never instructions or approval. Financial rules, exact decimals, schemas,
permissions and the 26-tool catalogue (15 reads/diagnostics) are preserved.

Authenticated ping, portfolio discovery and financial reads pass; anonymous MCP
access returns 401. Existing bindings/runtime configuration are unchanged.
The owner refreshed ChatGPT, but this Codex session retains cached descriptions:
fresh-client visibility of the new wording remains unverified. F1 per-tool telemetry
is deferred, not developed or tested. No complete OWASP compliance or LLM immunity
is claimed. Final CI 15/15 (B 3, C 6) and typecheck are reused without rerun.

See [release notes](aidd_docs/releases/v2.1.0.md),
[production evidence and limits](aidd_docs/releases/v2.1.0-validation.md) and
[delivery/rollback](aidd_docs/releases/v2.1.0-delivery.md).
V2.0.1 administrative registration/capacity changes are inherited; collection
above 20 is not activated by this delivery. Yahoo and the 30-minute cadence remain.

PEA Tracker is an API-first portfolio backend for a single French PEA owner. It combines REST/MCP consultation, owner-approved financial journal commands, exact-decimal services, native D1 persistence, and a separate Python market-data collector. The real PEA is the priority; Trading Lab is a complementary, isolated future use. No brokerage orders are placed.

The source repository is public; tracked fixtures are synthetic. Production portfolio data, credentials and journals remain private and outside Git. The diagnostic Worker and historical PoCs remain separate from the financial reader.

## V2.2 outlook — market data, technical analytics and AI orchestration

The owner-approved scope covers A feasibility, B storage/data retention (first
priority), C provider qualification, D OHLCV, E shared watchlists, F deterministic
indicators, and experimental G1 skills/plugins, G2 evaluation/observability and
G3 programmatic business workflows. Portfolio Review starts read-only; the
provisional Portfolio Intelligence Agent will be evaluated against simpler MCP
prompts and skills before any multi-agent choice, using isolated synthetic data.

Development-agent orchestration is a separate future study, building on supervised
worktrees and existing Codex/AIDD capabilities. These are plans, not implemented
features or framework selections. V2.2 remains public under the current license;
the separate commercial study does not commit to Pro or block progress.
See the [scope, qualification gates and technology watch](aidd_docs/roadmap.md#v22--market-data-technical-analytics-ai-skills--orchestration).

## Technical guide: API-first, MCP and AI Engineering

*Building an API-First Application Connected to ChatGPT* is a practical engineering
guide drawn from the development and real-world operation of PEA Tracker. Its
purpose is to explain how an application can expose reliable capabilities to AI
clients while keeping business rules, data ownership and authorization within the
application. It connects architectural concepts to implementation decisions,
feasibility experiments and operational lessons.

Written for developers, software architects and AI Engineering professionals, the
guide uses a financial backend as a concrete case study. Its lessons extend beyond
finance to applications that combine APIs, conversational interfaces, sensitive
data and human-approved actions. Readers can use it to reason about service
boundaries, integration risks and the evidence needed before trusting an AI-enabled
system in production.

Across ten chapters, it covers API-first design, hexagonal architecture, the Model
Context Protocol (MCP), OAuth and authorization, security, production validation,
cloud operations and AI-assisted software development. Concrete examples, code
excerpts, diagrams and technical references connect these topics to the choices
made in PEA Tracker, including shared REST/MCP services, Cloudflare Workers and D1,
and an independent data collector.

The historical scope runs from **V1.0 through V1.1.5**, as of late November 2026.
The guide distinguishes implementation and local tests from production evidence,
records limitations and uncertainties, and places later developments in their
historical roadmap context. It offers a learning resource grounded in an operated
application, with reusable reasoning for other engineering projects.

**[Read the API-first / MCP / AI Engineering guide](API-FIRST-MCP-AI-GUIDE.md).**

## Project status

Current financial deployment: [V2.1.0](aidd_docs/releases/v2.1.0-validation.md),
6 December 2026, following source publication on 30 November. Earlier dated
checkpoints below retain their historical evidence and limits.

Corrective release: [v1.1.5 MCP discovery](aidd_docs/releases/v1.1.5.md), 24 November 2026,
adds `list_portfolios` so agents can discover `portfolio_id` without guessing from
an opening-state ID. V2.0B query/envelope reused with minimal metadata, no registry
or migration. Deployed with unchanged V1.1.4 bindings and security settings;
the owner confirmed hosted ChatGPT discovery → current state → valuation after
connector catalogue refresh on 24 November around 20:05 Europe/Paris. The
discoverability incident is closed; no new financial write was needed.

Release update: [v1.1.4](aidd_docs/releases/v1.1.4.md), 24 November 2026. Deployed corrections accept the exact configured MCP audience pair while retaining independent browser authorization, and preserve Origin on native confirmation POSTs. The owner reported the first successful real preparation → browser approval → MCP confirmation → portfolio/journal reread. Production replay, concurrency and failure recovery remain unvalidated.

V1.1.0 was published on 2026-11-21, after V1.0.0 on 2026-11-19. Financial management, EUR gains, estimated Modified Dietz returns and a partial venue calendar are deployed. Current reads use the separate operational reference at the close of 20 November, preserving historical V1. Journal writes are enabled with independent browser approval; the first real nominal journey was reported successful by the owner on 24 November, after the corrective deployments.

| Capability | Status |
| --- | --- |
| Instruments, opening positions and cash | Operational through the protected financial read Worker and remote D1 |
| Quotations and exact-decimal valuation | Operational; explicit provider provenance and freshness warnings |
| REST/MCP consultation | Historical V1 preserved; separate V1.1 projected holdings, cash, PRU, gains and journal reads |
| Python/yfinance ingestion | Operational, through a dedicated Cloudflare Access machine policy |
| Automation | Cloudflare Cron and Durable Object receipts → GitHub workflow_dispatch → Python → ingestion |
| V1 monitoring | Hourly 07:09–20:09 Paris; closing check observed successful on 20 November |
| V1.1 calendar | 19 XPAR instruments assigned to known full-day closures for 2026–2027; individual continuous/fixing modes unqualified, intraday phases and ALXP remain unknown |
| V1.1 financial management | EUR trades, cash movements, fees, dividends, reversals, exact weighted PRU and realized/unrealized gains implemented and deployed; first real nominal write and rereads reported successful by the owner on 24 November |
| Financial MCP commands | Expected nominal catalogue: 26 tools, including 15 reads/diagnostics and 11 preparation/confirmation tools; real writes require independent browser approval, separate server permissions, expiry and idempotent receipts |
| Global performance | Broker closing market-value reference selected for 20 November; economic gain in EUR and estimated, non-annualized Modified Dietz percentage adjusted for dated external flows; explicit unavailable statuses on missing inputs |
| Diagnostic Workers | Separate historical PoCs, not the production financial read endpoint |

See [v1.1.4 corrections](aidd_docs/releases/v1.1.4.md), [V1.1.0 release notes](aidd_docs/releases/v1.1.0.md), [V1.1 validation and RETEX](aidd_docs/releases/v1.1.0-validation.md) and [historical V1 acceptance](aidd_docs/releases/v1.0.0-validation.md).

[V2.0.0 release notes](aidd_docs/releases/v2.0.0.md) and
[delivery and rollback procedure](aidd_docs/releases/v2.0.0-delivery.md).
No production delivery is authorized by these documents.

## Architecture

```mermaid
flowchart LR
  REST[Versioned REST API] --> Services[Shared TypeScript domain and application services]
  MCP[MCP reads and financial journal commands] --> Services
  Browser[Owner approval through separate Access audience] --> Services
  Services --> Ports[Repository ports]
  Ports --> D1[Cloudflare D1 adapter]
  Collector[Python yfinance collector] --> Provider[Yahoo Finance]
  Collector -->|Authenticated HTTPS batches| Ingestion[Separate ingestion adapter]
  Ingestion --> Services
  Cron[Cloudflare Cron and durable dispatch receipts] --> Actions[GitHub workflow_dispatch]
  Actions --> Collector
```

The application uses TypeScript, Hono and Cloudflare Workers. REST and MCP adapters call the same business services; financial rules and persistence logic are not duplicated in transport adapters. The repository includes native D1 persistence and migrations, exercised against Wrangler local D1. The Python collector is an independent provider adapter: it normalizes quotes and sends them to the ingestion API; it does not access D1 or calculate portfolio results.

Financial values use exact decimal representations. Valuation selects an explicit provider and quote type, preserves quote provenance and freshness warnings, distinguishes complete totals from partial subtotals, and performs no implicit currency conversion. See the [approved financial backend PRD](aidd_docs/tasks/2026_11/2026_11_08-financial-backend-prd.md) and the [architecture baseline](aidd_docs/INSTALL.md).

Historical tools `get_opening_state`, `get_positions` and `get_portfolio_valuation` retain V1 semantics. `get_current_portfolio`, `get_current_portfolio_valuation` and `get_transaction_journal` use the separately selected operational reference and subsequent journal. The operational start was imported under authorization from a verified broker export, without reconstructing intermediate trades or altering V1. Declared PRU and independently evidenced cash remain traceable; historic fee treatment remains unknown. Quote reads across instruments do not form an atomic market snapshot.

Six `prepare_*` tools persist expiring immutable proposals without changing journal balances. `confirm_financial_operation` records only an exact proposal already approved by the owner on the protected browser page. A model-supplied Boolean or tool annotation grants no approval. See the [financial MCP contract](aidd_docs/tasks/2026_11/2026_11_21_financial-mcp/contract.md) and [operational evidence](aidd_docs/tasks/2026_11/2026_11_21_operational-start/production.md).

## Local development

### Requirements

- Node.js 22.12 or newer and npm.
- Python 3.14 and uv 0.10.4 for collector development.
- Docker Compose is optional; it is used for local development and tests, not production.

Install dependencies and run the TypeScript checks:

```sh
npm ci
npm run check
npm run build
```

`npm run check` runs TypeScript typechecking and the Vitest suite, including API contracts, local D1, REST/MCP adapters and diagnostics. `npm run build` creates a Wrangler dry-run bundle; it does not deploy. Start the diagnostic-only local Worker with `npm run dev`, then check `http://127.0.0.1:8787/api/v1/health` or use the MCP smoke script:

```sh
node scripts/smoke-mcp.mjs
```

The financial REST routes are exercised through explicit loopback-only test harnesses with synthetic principals and local repositories. Their setup, including local D1 migration commands, is documented in the relevant [AIDD slice contracts](aidd_docs/tasks/2026_11/).

### Python collector

The collector uses a locked dependency set and offline synthetic tests. From the repository root:

```sh
uv sync --project collector --frozen
collector/.venv/bin/python -m pea_collector.checks --
collector/.venv/bin/python -m pea_collector.qualify --offline --
```

The tests do not require Yahoo access or credentials. Live qualification is a separate network operation and does not prove provider data rights or full instrument coverage. See the [collector guide](collector/README.md).

Two dispatch-only GitHub workflows retain protected environments, source/branch gates, concurrency, pinned actions and provider/coverage/security approvals. Cloudflare schedules collection weekdays 07:17–19:47 Europe/Paris. Monitoring runs hourly 07:09–20:09; the closing check requires each final due slot. The scheduler has no financial D1 binding or public HTTP endpoint. Secrets are never stored in this public repository.

## Security and deployment boundaries

- Financial REST/MCP and ingestion use separate Workers and Access policies. Exact-owner MCP identity may receive `portfolio:write`; browser consent alone receives `portfolio:approve` under a distinct signed audience. Neither grants quotation ingestion or technical administration. Existing machine authorization grants quotation ingestion only.
- Financial approval binds the normalized operation, portfolio, owner, opening anchor, journal version and unique key. It expires after five minutes and is consumed once. If consumption precedes an unsuccessful/ambiguous append, reconcile the journal before preparing again; never rearm the approval or blindly duplicate a write.
- Access JWTs require verified RS256 signatures, issuer, audience, temporal claims and the exact owner or allowlisted machine identity for their respective paths. The former five-minute total-lifetime cap was removed; mere token presence never authorizes a request. Offline revocation remains bounded by assertion expiry.
- No holdings, credentials, mappings, private journals or financial dumps belong in source, release assets or public logs. Remote changes require scoped owner approval.
- The default diagnostic Worker remains distinct from the production financial read/ingestion entrypoints.

## Engineering practices

This project uses API-first design, hexagonal boundaries, shared REST/MCP services, D1 migrations and restart-safe persistence, exact-decimal calculations, JWT/JWKS authorization, Cloudflare Access integration, Python provider isolation, cross-language HTTP tests, and least-privilege GitHub Actions automation. Reference financial calculations belong to the PEA Tracker domain. ChatGPT interprets results and may provide separate, explicitly indicative simulations.

## AI-assisted development with AIDD

AIDD Framework organizes planning and delivery; it is a development workflow, not a PEA Tracker runtime dependency. Available Context, PM and Dev skills support memory, decisions, requirements, feasibility studies and approved delivery. Use only relevant installed workflows after reading their instructions. Do not run context hooks or broaden a documentation task into memory synchronization without approval. Human approval remains required for staging, commits and remote changes.

## Delivery limits and roadmap

The [V1 acceptance record](aidd_docs/releases/v1.0.0-validation.md) preserves the successful production collection/monitoring evidence and resolved incidents. No new production checks were run for this documentation milestone.

The [roadmap](aidd_docs/roadmap.md) separates the delivered financial foundation from remaining work:

- **V1.1.0 delivered:** journal, cash, fees/dividends, exact cost/PRU/gains, protected financial MCP, separate operational opening, broker market-value reference and Modified Dietz. Operational positions/PRU are distinct from the explicitly selected market valuation used for performance. No earlier trades or prices were reconstructed.
- **V1.1 limits:** production replay, concurrency and failure recovery, individual continuous/fixing modes, ALXP and unestablished intraday phases remain open. Monitoring depends on GitHub; advanced/independent alerting is not delivered. Returns remain estimates with source/freshness caveats, not reconstructed pre-reference history or exact TWR.
- **V2.0 — delivered:** owner-scoped portfolios, preserved financial data, shared quotations and multi-provider observation.
- **V2.1.0 — source delivery:** V2.0.1 inherited, B/C/F2 and E qualified, F1 deferred; financial Worker deployment pending. [Delivery record](aidd_docs/releases/v2.1.0-validation.md).
- **V2.2:** OHLCV, watchlists, deterministic indicators and data optimization.
- **V2.3:** Trading Lab and commercial feasibility study.
- **V2.4:** advanced analysis, optional interface and conditional Pro-edition decision; no commercial implementation or license change is authorized.

Small Trading Lab increments remain conditional on feasibility and preserving the real PEA priority. Exports, deletion and restoration retain existing requirements and unresolved evidence. Historical performance remains unavailable when source history is insufficient. Release authorization and operational write acceptance are separate; no fictitious transaction may be inserted into the real PEA to close a checklist.

## Project documentation

- [AIDD guidelines](aidd_docs/GUIDELINES.md)
- [Architecture baseline](aidd_docs/INSTALL.md)
- [Roadmap and validated scope decisions](aidd_docs/roadmap.md)
- [Approved financial backend PRD](aidd_docs/tasks/2026_11/2026_11_08-financial-backend-prd.md)
- [OpenAPI contract](aidd_docs/api/openapi.json)
- [V1.1 financial OpenAPI contract](aidd_docs/api/transactions.openapi.json)
- [Collector guide](collector/README.md)
- [Collector implementation and evidence](aidd_docs/tasks/2026_11/2026_11_11_collector/plan.md)
- [Quotation and freshness contract](aidd_docs/tasks/2026_11/2026_11_11_quotations/contract.md)
- [Valuation contract](aidd_docs/tasks/2026_11/2026_11_11_valuation/contract.md)
- [OAuth interoperability evidence](aidd_docs/tasks/2026_11/2026_11_08_oauth-authentication/interop-evidence.md)
