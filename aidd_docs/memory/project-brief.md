# Project Brief

## V2.2-B1 closed / B2 prepared — 20 December 2026

Owner closes B1 and validates the Turso/libSQL direction. [Acquired results and
B2 plan](../tasks/2026_12/2026_12_20_v2_2b-migration/plan.md) supersede earlier B1
pending statuses. B2.1 migrations → B2.2 adapters → B2.3 validation → B2.4 recovery/
cutover preparation → B2.5 explicitly authorized real migration. C onward develop
on Turso after accepted cutover. D1 stays in production until B2.5; retention remains
separate and unresolved. Preparation only: no implementation or operational authority.

## V2.2-A closure — 6 December 2026

The owner explicitly closed A after governance PR #1, squash-merged as
`1a7c8e213bba5b677051ab92faa22d57b334603f`. [Closure and B1 handoff](../tasks/2026_12/2026_12_06_v2_2a-feasibility/plan.md)
supersede the preparation statuses below. B1 is the next priority, not started;
closure grants no D1 access or implementation authority. Human-supervised PR
integration is demonstrated; agentic review/delegation/programmatic orchestration
and required CI are not. No framework selected or quantitative productivity gain.

## V2.2-A local scoping — 6 December 2026

[Consolidated scoping](../tasks/2026_12/2026_12_06_v2_2a-feasibility/plan.md),
[storage/B1 proposal](../tasks/2026_12/2026_12_06_v2_2a-feasibility/storage.md) and
[development orchestration](../tasks/2026_12/2026_12_06_v2_2a-feasibility/orchestration.md)
are prepared locally for owner validation, not approved implementation decisions.
B remains first: actual capacity and retention/replay contracts before collection
growth. Codex native precedes conditional SDK experimentation; no custom orchestrator
selected. AIDD session resumption is a qualitative observation, without measured
productivity gains. No subagent, installation, functional change or remote action.
Only objective technical licensing/data-use constraints belong in these artifacts.

## Current handoff — 6 December 2026

V2.1 source was released 30 November; its financial Worker is deployed 6 December.
[Evidence and client-description visibility limit](../releases/v2.1.0-validation.md).
V2.2 — Market Data, Technical Analytics, AI Skills & Orchestration — is an
owner-approved vision, not delivered code: A feasibility; B storage/retention first;
C providers; D OHLCV; E shared watchlists; F deterministic indicators; experimental
G1 skills/plugins, G2 evaluation/observability, G3 programmatic business workflows.
Portfolio Review starts read-only on existing capabilities; Portfolio Intelligence
Agent is a provisional workflow to compare with prompt/skill/simple baselines.
Use isolated synthetic data, no financial writes or new permissions. Framework,
API access, licensing, costs and production integration remain to qualify.
Development-agent orchestration is a distinct future axis; start with native
Codex/SDK and AIDD, preserving human gates and measuring coordination/quota costs.
V2.2 remains public under the existing license. V2.3 retains Trading Lab/journal/
simulations with conditional agentic workflows; V2.4 retains advanced statistics,
adds conditional documentary research/enriched orchestration and possible UI.
A separate ChatGPT **PEA Tracker — Product Strategy & Market Research** study is
anticipated before V2.2, without blocking it on exhaustive research. Pro/hybrid/
public professional showcase are options, not a commercial decision. No second
repository, multi-tenancy or commercial implementation is approved.
[Roadmap and provider/editorial decisions](../roadmap.md); [engineering RETEX](../tasks/2026_11/2026_11_27_v2_1a-mcp-security/retex.md).

V2.0.0 license decision: PolyForm Noncommercial 1.0.0 for project-owned new changes;
prior MIT grants (including published V2 branches) and upstream rights remain.
[Scope](../../LICENSING.md); [delivery gates](../releases/v2.0.0-delivery.md).

## Published delivery — reviewed 2026-11-24

V1.1.0 was published on 21 November after V1.0.0. The financial foundation is
implemented, locally tested and deployed on the existing Worker. Historical V1 reads are preserved;
current reads use a separately imported operational reference and an initially
empty journal, without reconstructing omitted trades. Financial MCP commands are
enabled with exact-owner authorization and independent browser approval. After the deployed authentication/native-form fixes, the owner reported the first
real nominal preparation, independent browser approval, MCP confirmation and
portfolio/journal rereads on 24 November. Production replay, concurrency and failure
recovery remain unvalidated. See the [v1.1.4 update](../releases/v1.1.4.md).

Exact cost/PRU, fees, dividends, realized/unrealized gains and dated external flows
are implemented. Historical fee treatment remains unknown. The separate broker
market-value reference at the 20 November close supports EUR economic gain and
estimated non-annualized Modified Dietz with dated external flows, source caveats
and explicit unavailable states. No earlier transactions/prices are reconstructed.
The 18 MCP tools provide 11 reads/diagnostics, six preparations and one confirmation;
browser approval has its own server permission. The partial venue calendar covers
19 XPAR instruments on fully closed days; individual modes/intraday/ALXP remain
unknown. Closing monitoring succeeded on 20 November; independent alerting remains
open in the [roadmap](../roadmap.md). Do not reopen completed OAuth diagnostics or
financial implementation solely because older slice documents describe local scope.

[Release scope](../releases/v1.1.0.md), [consolidated validation](../releases/v1.1.0-validation.md)
and [financial security contract](../tasks/2026_11/2026_11_21_financial-mcp/contract.md).
New commits and remote changes still require the applicable explicit authorization.

## What it is

- PEA Tracker is a personal, source-available, API-first portfolio project for one owner with approximately 20 stocks/ETFs in a Bourse Direct PEA.
- V1 provides catalogue, declared opening positions/PRU/cash, stored quotations and exact EUR valuation through shared REST/read-only MCP services on native D1. Prior real ChatGPT reads and hosted ingestion are operational evidence; synthetic tests establish separate local behavior. The diagnostic default Worker remains a distinct composition. See [current V1 evidence](../tasks/2026_11/2026_11_14_live-quotations-read/runbook.md).
- The owner confirmed REST `/api/v1` with OpenAPI as the reusable product interface and MCP `/mcp` as an AI-facing adapter over shared services. This is one application/codebase; no mandatory portfolio UI or speculative tenancy.

## Why it exists

- Replace manual screenshots with timestamped, structured portfolio information accessible to AI assistants through protected MCP consultation and owner-approved journal commands.
- Keep public source code separate from private financial data; never store brokerage credentials or execute trades.
- Protect the real PEA first. Trading Lab is a complementary, isolated future use; reference financial calculations belong to the domain. ChatGPT interprets results and may perform separate, explicitly indicative simulations.

## Domain language

| Term | Meaning |
| --- | --- |
| PEA | French equity savings account |
| Declared PRU | Broker-supplied unit value retained as a declaration; not an exact reconstructed historical total cost |
| Calculated PRU / cost basis | Implemented exact weighted-average cost; declared buy fees capitalized, sell fees deducted from proceeds; historical fee treatment unknown |
| Unrealized gains | Current valuation relative to approved remaining cost basis; distinct from total portfolio performance |
| Total portfolio performance | EUR economic gain and estimated Modified Dietz since the selected 20 November broker market-value reference, adjusted for dated external flows; unavailable on missing/incompatible inputs, not reconstructed prior history |
| market_timestamp | Timestamp associated with the provider's market observation |
| fetched_at | Time the collector obtained the observation |
| MCP ping | Non-sensitive protocol connectivity probe; proves neither portfolio correctness nor authentication |

## Scope authority

- The approved architecture baseline is [INSTALL.md](../INSTALL.md).
- The [roadmap](../roadmap.md) governs future version scope: V1.1 financial management is deployed with explicit local/production evidence and outstanding acceptance limits; V2.3 holds periodic performance, TWR/XIRR, allocation and advanced analysis. Future scope is not implicitly approved. Exports, deletion and restoration retain existing requirements without an invented version assignment.
- Detailed portfolio accounting and performance methodology belong in a PRD before implementation; do not infer rules from the architecture.
- The [financial backend PRD](../tasks/2026_11/2026_11_08-financial-backend-prd.md) preserves its owner-approved product baseline (2026-11-08) and adds a dated current-scope supplement. Dated opening state initializes existing holdings without fabricated transactions; incomplete source history means unavailable historical performance.
- The owner approved [Financial Instruments implementation](../tasks/2026_11/2026_11_08_financial-instruments/plan.md), including real loopback HTTP tests with synthetic principals; its [OpenAPI contract](../api/openapi.json) is implemented locally. Catalog delivery does not depend on advanced financial rules. The broader [design proposal](../tasks/2026_11/2026_11_06_financial-backend/design.md) remains context, not blanket approval.
- Historical synthetic/local approvals were followed by separately authorized V1 operation and the published V1.1.0. Use the [consolidated evidence](../releases/v1.1.0-validation.md) for delivered scope, partial calendar activation and closing monitoring, keeping earlier pending checkpoints historical. The first real nominal financial write and rereads were owner-reported successful on 24 November; this does not certify production replay or all security/recovery gates. Code, new data loads, tests, remote operations, Git staging/publication and security changes still require their applicable authorization; historical permissions are not permanent.
