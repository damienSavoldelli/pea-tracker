# Building an API-First Application Connected to ChatGPT

**Case study:** PEA Tracker V1.0–V1.1.5, as of late November 2026. Later developments are discussed in their historical roadmap context.

## Purpose

A practical, pedagogical engineering guide explaining the concepts, architecture decisions, proof-of-concept work, implementation, tests, security and reusable lessons from PEA Tracker. Not a glossary, product manual or deployment-only tutorial.

## Contents

1. From Requirements to Technology Choices

2. Why API-First?

3. Understanding MCP Through a Real Application

4. Designing Maintainable Boundaries — Hexagonal Architecture

5. From Feasibility Studies to Production — PoCs, Testing and Validation

6. Securing MCP and Financial Operations — OAuth and Authorization

7. Operating a Real Cloud Application — Workers, D1 and Data Collection

8. AI-Assisted Software Engineering: Methods, Tools and Validation

9. Lessons You Can Reuse

10. References and Further Reading

## Chapter 1 — From Requirements to Technology Choices

### 1.1 Start with the problem, not the platform

PEA Tracker grew out of a personal need: to centralize the data from my French equity savings plan (PEA), making it easier to monitor and analyze my portfolio with ChatGPT without having to manually share screenshots or re-enter information in every conversation. Its original scope covered instruments, positions, cash balances, quotations and portfolio valuation. A second goal was to explore AI integration in a real business application, particularly through MCP, while retaining an architecture independent of the AI client. As the project progressed, this exploration extended to AI-assisted software engineering methods, from design to product validation.

The project's ambitions grew during development. Beyond simply viewing the portfolio, PEA Tracker is gradually evolving into a tool for portfolio management, analysis and decision support. My goal is to better understand investment performance, assess allocation choices and refine buy and sell decisions using structured, reliable data.

Plans for future development also include technical indicators, watchlists and a dedicated trading experimentation environment, separate from the management of the real portfolio.

AI serves as a tool for analysis and decision support, without replacing the investor or placing orders directly with the broker.

### 1.2 Requirements and constraints

The documented priorities are a maintainable API-first application, independent business logic, separate REST and MCP adapters, an infrastructure budget close to **€0**, modest operational costs, and strong financial-data security.

Quotation ingestion must be authenticated, idempotent and separate from owner-facing reads. The MCP adapter must not gain ingestion or administrative privileges.

### 1.3 Technology stack explained

The stack was selected to meet these requirements within the project's budget, using simple components with complementary roles.

The following table summarizes the main technologies selected and their roles in PEA Tracker. The reasons behind some of these choices—notably Cloudflare, Hono and Python—are explained below.

| Technology | Role |
| --- | --- |
| TypeScript + Hono | Lightweight API implementation and shared application services |
| Cloudflare Workers | Serverless runtime for the quotation-ingestion and financial-read services |
| Cloudflare D1 | Managed relational SQL database built on SQLite; stores instruments, quotations and financial data |
| REST | Versioned API interface, independent of the client |
| MCP | Adapter exposing selected application capabilities as MCP tools |
| Python + yfinance | Collects Yahoo Finance market quotations |
| GitHub Actions | Executes quotation collection and missing-cycle monitoring workflows |
| Cloudflare Access / OAuth | Authenticates and protects owner-facing API/MCP access |

**What is D1?** Cloudflare D1 is Cloudflare's managed SQL database built on SQLite. It is the persistence layer, not another Worker or a general-purpose application server.

**Why Cloudflare? A pragmatic cost-driven decision.** From the outset, PEA Tracker was a personal project intended to run with an infrastructure budget close to **€0**. During the initial design discussion, ChatGPT suggested Cloudflare primarily because its free-tier offering appeared compatible with that constraint. Workers offered a way to run the API without managing a server, while D1 provided managed SQL persistence.

No formal cloud-provider benchmark was conducted, nor was one necessary for a project of this scale. Instead, the approach was to select a simple, low-cost candidate and progressively verify its technical suitability through focused tests and real integrations. Free-tier quotas, pricing and usage conditions must be revisited as the application evolves.

For this project, budget and operational simplicity guided the initial choice; focused tests then assessed its technical suitability.

**Why Hono instead of FastAPI, and why Python for the collector?** During the design discussion, a Python/FastAPI backend was considered. Although Cloudflare Workers supports Python execution, that runtime has different compatibility and deployment constraints from a conventional Python server. For the selected Workers-based REST/MCP application, TypeScript and the lightweight Hono framework offered the simpler integration path. This was a pragmatic feasibility assessment, **not** a measured FastAPI-versus-Hono benchmark or a claim that FastAPI cannot support MCP.

Python was retained where it served a direct purpose: **yfinance is a Python library**. GitHub Actions runs the Python collector without requiring a permanent Python server; the collector then sends quotations over authenticated HTTPS to the TypeScript ingestion Worker. Using two languages is intentional: each has a clear responsibility, with an HTTP interface between them.

### 1.4 How the components work together

**Collection and storage.** The Python/yfinance collector runs through GitHub Actions and sends quotations to a separately authenticated ingestion Worker. That Worker persists records in D1.

**Data access.** Application services access persistence through repository ports. REST and MCP are separate adapters over shared domain and application logic. The AI client uses the MCP adapter; portfolio valuation rules remain in the application.

Separating ingestion from reading is a security decision: credentials used to submit quotations do not grant the reader permission to ingest or administer data.

### 1.5 Authentication: an evolution, not a single decision

**First stage:** an Auth0 proof of concept preceded the Cloudflare Access / OAuth approach used for the MCP integration.

**ChatGPT integration:** the documented interoperability work encountered a “Redirect URI not allowed by application configuration” error, subsequently addressed through Managed OAuth and the ChatGPT redirect configuration.

These historical stages do not represent two production identity systems operating simultaneously.

### 1.6 What feasibility tests actually proved

- Synthetic D1 tests covered ingestion, immutable receipts, idempotent replay and restoration.

- The first real Airbus quotation (Yahoo symbol AIR.PA) was collected with yfinance, persisted with a market timestamp and receipt, and the ingestion path was closed again.

- A Python collector request returned HTTP 403 while a curl/JWT route worked. After adjusting TLS certificates using certifi and the HTTP User-Agent, a real HTTP 201 response and an idempotent replay were confirmed. The exact historical attribution of the 403 to Cloudflare code 1010 was not proven.

- A real GitHub Actions collection succeeded, and a subsequent 20 November end-of-day automatic cycle was confirmed.

- V1.1 was released on 21 November 2026. ChatGPT displayed 18 MCP tools and verified financial reads including performance; anonymous MCP access returned HTTP 401.

The financial-write workflow was verified in real conditions on 24 November (see Chapter 5).

### 1.7 Trade-offs and open questions

**Cloudflare Workers and D1 — operations and costs**

Workers and D1 remove the need to administer a conventional server, but their quotas, costs and SQL constraints still need review as usage grows.

**GitHub Actions and Cloudflare Cron — scheduling and execution**

GitHub Actions' native `schedule` did not trigger the expected collections during our tests. Scheduling was therefore delegated to **Cloudflare Cron**, which invokes the GitHub workflow through `workflow_dispatch`; GitHub Actions still runs the Python collector.

Dispatch receipts and missing-cycle monitoring complement this setup. Ongoing reliability is assessed through successive collection cycles.

**Lesson:** distinguish execution reliability from trigger reliability.

**yfinance — current limitations and future options**

In V1.1, yfinance remains the quotation source for the documented instruments; data freshness, coverage and usage rights still require attention.

At the end of V1.1.5, assessing additional data providers was part of the planned V2.0 work.

### 1.8 What the first architecture decisions taught us

Start from requirements, assign one clear responsibility to each component, and keep business logic independent from interfaces.

Test critical assumptions with targeted PoCs.

Document successes, incidents, uncertainties and the distinction between local testing and production acceptance.

### Sources and references

**Official technology and conceptual references (independent of PEA Tracker):**

- [Cloudflare Workers — Overview](https://developers.cloudflare.com/workers/) — serverless runtime

- [Cloudflare D1 — Overview](https://developers.cloudflare.com/d1/) and [D1 limits](https://developers.cloudflare.com/d1/platform/limits/) — SQLite-based managed persistence and constraints

- [Hono — Cloudflare Workers guide](https://hono.dev/docs/getting-started/cloudflare-workers) — API framework

- [GitHub Actions — Workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) and [scheduled workflow limitations](https://docs.github.com/en/actions/how-tos/troubleshoot-workflows) — automation and scheduling reliability

- [yfinance — Project documentation and disclaimer](https://github.com/ranaroussi/yfinance) — unofficial market-data integration; its license is not a license to redistribute Yahoo Finance data

- [Cloudflare Access — Securing MCP servers](https://developers.cloudflare.com/cloudflare-one/access-controls/ai-controls/secure-mcp-servers/) and [OIDC SaaS integration](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/saas-apps/generic-oidc-saas/) — identity and authorization configuration

- [Auth0 — Authorization Code Flow](https://auth0.com/docs/get-started/authentication-and-authorization-flow/authorization-code-flow) — background for the historical authentication PoC

- [MCP — Protocol specification](https://modelcontextprotocol.io/specification/2025-11-25) — protocol capabilities and interoperability

**Project-specific evidence (why we can say what PEA Tracker actually implemented and tested):**

- [README — Architecture](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#architecture)

- [Architecture and deployment baseline](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/INSTALL.md)

- [V1.1 validation and RETEX](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.1.0-validation.md)

- [OAuth interoperability evidence](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/tasks/2026_11/2026_11_08_oauth-authentication/interop-evidence.md)

## Chapter 2 — Why API-First?

### 2.1 What API-first actually means

API-first means deliberately designing the application's capabilities and their contracts, rather than letting the first user interface define the system. It does **not** mean every internal method must become a public HTTP endpoint. Nor does it require microservices, a heavyweight API gateway, or an exhaustive specification before writing any code.

PEA Tracker began with a practical need: access a private French equity savings plan (PEA), calculate its value and, later, manage its financial journal. ChatGPT was the first conversational interface, but positions, accounting rules, market-data ingestion and authorization had to remain within the application. Those responsibilities must remain intact if the client changes.

### 2.2 The alternative: building for a specific AI client

A client-specific implementation could place financial calculations directly inside MCP tool handlers. It would initially appear simpler, but any later web interface or automated consumer would need to reproduce the same rules. Worse, differences between clients could produce inconsistent cash balances or gains.

PEA Tracker keeps financial capabilities in application services, while adapters translate external requests into calls to those services. MCP is an adapter, not the business domain. This leaves room for other clients without suggesting they have already been built.

### 2.3 Contracts, services and adapters

The documented stack uses TypeScript/Hono on Cloudflare Workers. REST and MCP expose application capabilities through different protocols, while the financial domain and application services remain shared. Repository ports separate business operations from the Cloudflare D1 persistence adapter. A separate Python/yfinance collector sends quotations through an authenticated ingestion endpoint, rather than writing portfolio data through the read interface.

```text
REST client ── REST adapter ──┐
                             ├── application/domain services ── repository ports ── D1 adapter
AI client ─ MCP adapter ──────┘

Python/yfinance collector ── authenticated ingestion adapter ── quotation persistence
```

*Conceptual diagram: the actual deployment has separate ingestion and financial-read Workers. This sketch illustrates responsibilities, not a complete runtime topology or security flow.*

An API contract describes how a consumer invokes a capability and interprets the response: operations, parameters, data shapes, errors and access conditions. REST contracts can be described using OpenAPI; MCP tool definitions provide a different client-facing contract. The two interfaces need not offer identical operations, but they must preserve the same financial meaning.

### 2.4 A concrete example: portfolio valuation

Imagine a client asks for the current portfolio valuation. The adapter should validate the request and identify the authorized owner, then invoke the shared valuation capability. The application retrieves positions, quotations and cash balances, calculates gains, and returns a structured result. REST delivers it as a JSON response over HTTP; MCP returns it as a tool result that the AI client can explain. The language model is not responsible for authoritative financial calculations or authorization.

The two adapters share business logic while retaining their own interface contracts.

**Real code example: sharing a service between REST and MCP.** The following excerpts show a current-portfolio-state read, rather than a valuation calculation. The REST adapter extracts the request identifier and selects a service according to the requested view:

```typescript
return Response.json(view === 'state' ? await dependencies.portfolio.current(principal, id)
        : await dependencies.valuation.current(principal, id, query), { headers });
```

The MCP adapter passes the identifier supplied in the tool arguments and the authenticated principal:

```typescript
input => guarded(() => portfolio.current(financial.principal, input.portfolio_id)));
```

The composition root injects the same PortfolioService instance into both adapters. The principal represents the verified identity and permissions; guarded wraps the MCP call. Each adapter retains its own transport checks, but the business logic for the read is not reimplemented. This does not imply identical REST and MCP coverage.

```text
REST client              MCP / AI client
     |                         |
REST adapter             MCP adapter
     |                         |
     +------------+------------+
                  |
        PortfolioService.current
                  |
         Ports and persistence
```

Simplified conceptual diagram. Sources of the non-standalone excerpts: [src/adapters/rest/current-portfolio.ts:36–37](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/src/adapters/rest/current-portfolio.ts#L36-L37), [src/adapters/mcp/handler.ts:98–98](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/src/adapters/mcp/handler.ts#L98-L98). [Composition root](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/src/entrypoints/access-financial.ts#L93-L94).

### 2.5 The cost of API-first

API-first is not free: it adds interface design, input validation, adapter boundaries, error semantics and contract tests. Small one-off scripts may not need this separation. In PEA Tracker, the combination of financial correctness, authenticated ingestion, MCP integration and possible future clients made the trade-off reasonable.

API-first also does **not** guarantee security or data quality. Authorization must be enforced server-side, data freshness must be surfaced explicitly, and ingestion must remain isolated. In V1.1, financial writes require a separately authenticated browser approval; an MCP tool call alone cannot be treated as the owner's final authorization.

### 2.6 Evidence, tests and validation boundaries

The project documentation records synthetic REST/MCP contract checks, local D1 integration tests and OAuth interoperability experiments. The financial-read Worker is deployed; its MCP tools and V1.1 financial reads, including **estimated, non-annualized Modified Dietz performance**, were checked through ChatGPT. Historical TWR/XIRR series are outside the scope of this calculation. Anonymous MCP access was rejected with HTTP 401.

The tests and production reads confirmed the behavior of the interfaces examined. Chapter 5 details the financial-write workflow.

### 2.7 When API-first is worth the effort

Start with the capabilities that must remain correct regardless of the client. Give adapters protocol-specific responsibilities, keep financial rules and permissions server-side, and test both shared behavior and each public boundary. Use API-first where multiple consumers, integration needs or long-lived data justify the added structure; do not adopt it as a slogan.

### Sources and references

**Independent conceptual references**

- [OpenAPI Specification](https://spec.openapis.org/oas/) — describing HTTP interfaces and contracts

- [Alistair Cockburn, Hexagonal Architecture (original article)](https://alistair.cockburn.us/hexagonal-architecture) — ports, adapters and independent application boundaries

- [MCP specification — Architecture](https://modelcontextprotocol.io/specification/2025-11-25/architecture) — host, client and server separation

**PEA Tracker implementation evidence**

- [README — Architecture](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#architecture)

- [Architecture baseline](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/INSTALL.md)

- [V1.1 validation](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.1.0-validation.md)

## Chapter 3 — Understanding MCP Through a Real Application

### 3.1 What problem does MCP solve?

A language model can discuss a portfolio, but it does not automatically have trustworthy access to current holdings, quotations or accounting records. The **Model Context Protocol (MCP)** provides a standardized way for an AI host to discover and invoke capabilities exposed by external servers. It does not replace the application API, database or authorization system.

I use ChatGPT as the conversational interface. PEA Tracker exposes an MCP server and remains the source of truth for the portfolio. The language model can request a valuation and explain the returned result; it must not invent a live price, decide who owns a portfolio or compute authoritative financial balances from conversational memory.

### 3.2 Host, client, server and tools

MCP distinguishes the **host** (the AI application), a **client** maintaining the protocol connection, and a **server** exposing capabilities. A server can expose **tools** for operations, **resources** for contextual data and **prompts** for reusable interaction templates. PEA Tracker focuses on tools.

A tool has a name, a description and an input schema. A client can discover available tools and invoke one with structured arguments. The server then validates the request, enforces its own permissions and returns structured information or an error. Tool descriptions guide the model; they are **not security controls**.

### 3.3 The PEA Tracker integration

PEA Tracker exposes a remote MCP endpoint using **Streamable HTTP**, through an adapter on its financial-read Cloudflare Worker. The MCP layer calls shared TypeScript application services; it does not contain a second implementation of the portfolio rules. Repository adapters provide access to application data stored in Cloudflare D1.

A simplified interaction:

```text
Portfolio owner
      │ asks for valuation
      ▼
ChatGPT host / MCP client
      │ discovers or calls an authorized tool
      ▼
PEA Tracker MCP endpoint (Streamable HTTP)
      │ authenticates and validates request
      ▼
Shared application service
      │ reads authorized portfolio state and quotations
      ▼
D1 persistence adapter
      │
      ▼
Structured MCP result → model explanation
```

This is a **conceptual sequence**, not a wire-level trace. The precise HTTP exchange, OAuth redirects and token verification belong in the security chapter.

### 3.4 Real tools: reads versus financial commands

At the documented V1.1 production checkpoint, ChatGPT exposed **18 MCP tools**: **11 for reading and diagnostics, six for preparing operations, and one for confirmation**. Existing V1 reads such as `get_positions` and `get_portfolio_valuation` retain their historical semantics. V1.1 tools such as `get_current_portfolio`, `get_current_portfolio_valuation` and `get_transaction_journal` use a separate operational opening balance and the transactions recorded in the journal thereafter.

Similarly named tools can represent different financial reference models. Tool naming, descriptions and returned metadata must prevent a client from silently mixing them.

The six `prepare_*` operations create **expiring, immutable proposals**, not immediate balance changes. `confirm_financial_operation` can record only a proposal that the exact owner has approved separately in a protected browser flow. A model-generated confirmation, a tool annotation or a Boolean argument does not constitute authorization.

V1.1.5 brings the fully enabled catalogue to 19 tools (12 reads/diagnostics, six preparations and one confirmation), without expanding permissions.

### 3.5 Why MCP is an adapter, not an autonomous financial agent

The AI chooses when to request a tool and may summarize its response. The server is responsible for input validation, authorization of the specific owner, business invariants, idempotency and audit receipts. The language model cannot grant itself ingestion rights, administrator permissions or approval to write financial operations.

This architecture also limits the consequences of prompt injection: untrusted text may influence a model's proposed action, but the server must still reject unauthorized requests. MCP enables integration; it does not make a tool call safe by itself.

The LLM remains outside the trust boundary: its arguments and retrieved content must be treated as untrusted input even when the OAuth session is authenticated.

### 3.6 Feasibility and interoperability evidence

The project's history covers early synthetic MCP experiments, OAuth interoperability testing and the subsequent deployment of the financial-read service. During ChatGPT OAuth testing, a redirect-URI configuration error blocked the flow; Managed OAuth and the correct redirect configuration resolved that documented issue.

For V1.1, the repository records local contract and D1 integration tests, deployment of the financial reader, direct verification of the 18-tool catalogue in the same client and financial reads (including performance), and rejection of anonymous MCP access with HTTP 401. These are **different evidence levels**: a tool appearing in the catalogue is not proof that every tool has completed a real production business transaction.

The financial-write workflow was also verified in real conditions (see Chapter 6).

### 3.7 Designing MCP tools that remain under control

- Expose **business capabilities**, not raw database operations.

- Keep tool descriptions and input schemas explicit, but enforce authorization on the server.

- Distinguish observation from mutation; make sensitive changes multi-step and auditable.

- Preserve semantic compatibility when adding new tools and financial reference models.

- Test discovery, authorization, errors, structured results and actual business outcomes separately.

**Case study: a correct API is not enough for an autonomous agent.** On 24 November, `get_current_portfolio` required `portfolio_id`, but no tool exposed that identifier. ChatGPT substituted `opening_state.id`, which identifies a revision rather than a portfolio. The resulting `portfolio_access_denied` was correct. V1.1.5 adds `list_portfolios`, restricted to authorized resources, and directs dependent tools to its `data[].id`.

The journey `list_portfolios` → `get_current_portfolio` → `get_current_portfolio_valuation` was accepted in the same hosted environment after refreshing the catalogue, without manual IDs or writes. Every required parameter should have explicit provenance and an authorized discovery path without circular dependencies. Descriptions and structured responses support that journey but never replace server checks. The contract uses `limit` and `after` for pagination, with `data`, `page.next_after` and `read_only` in the response. It anticipates the V2.0B registry without inventing metadata or duplicating tool registration.

**Real code example: making an identifier discoverable.** In V1.1.5, the application method called by list_portfolios provides an authorized identifier without requiring the agent to know internal configuration.

```typescript
async listPortfolios(principal: Principal | null, input: unknown = {}) {
    this.authorize(principal, this.binding.portfolio_id, false);
    const query = portfolioListQuerySchema.safeParse(input);
    if (!query.success) throw new ApplicationError(400, 'invalid_query');
    const { balances } = await this.journal(principal, this.binding.portfolio_id);
    const data = query.data.after === undefined || balances.portfolio_id > query.data.after
      ? [{ id: balances.portfolio_id, kind: balances.kind, status: 'active' as const }] : [];
    return { data, page: { next_after: null }, read_only: true as const };
  }
```

The method first checks permissions and ownership, then validates the query and reads the configured portfolio journal. It returns data[].id, kind and status, with a pagination envelope that supports future changes. This version lists only one configured portfolio; read_only describes the read, not a write permission. The agent must reuse data[].id rather than an opening revision identifier.

```text
Before V1.1.5                 After V1.1.5
get_current_portfolio         list_portfolios
        |                            |
Unknown portfolio_id          Authorized data[].id
        |                            |
Wrong revision ID             get_current_portfolio
        |                            |
403 denial                    Successful read
```

Observed discovery and authorization workflow. Source: [src/application/financial-mcp.ts:40–48](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/src/application/financial-mcp.ts#L40-L48).

### Sources and references

**Protocol and security**

- [MCP — Introduction](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro)

- [MCP — Architecture](https://modelcontextprotocol.io/specification/2025-11-25/architecture)

- [MCP — Tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)

- [MCP — Transports](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)

- [MCP — Authorization](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)

**PEA Tracker evidence**

- [README — MCP integration architecture](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#architecture)

- [Financial MCP contract](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/tasks/2026_11/2026_11_21_financial-mcp/contract.md)

- [OAuth interoperability evidence](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/tasks/2026_11/2026_11_08_oauth-authentication/interop-evidence.md)

- [V1.1 validation](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.1.0-validation.md)

## Chapter 4 — Designing Maintainable Boundaries: Hexagonal Architecture

### 4.1 Why Architecture Matters, Even in a Project with a Focused Scope

PEA Tracker provides several ways to interact with financial data: REST, MCP for compatible hosts, authenticated quotation ingestion, and a separate owner-approval flow for financial operations. Without clear boundaries, each interface could end up with its own valuation rules, database queries or security assumptions.

**Hexagonal architecture**, also called *ports and adapters*, keeps business capabilities independent of how requests arrive and where data is stored. This does not require microservices or an elaborate domain-driven design framework.

### 4.2 Domain, application services, ports and adapters

- **Domain:** financial meaning and invariants, including holdings, cash, exact-decimal calculations, gains and journal rules.

- **Application services:** coordinate use cases, such as portfolio valuation or recording a permitted journal operation.

- **Ports:** interfaces expressing dependencies needed by application logic, notably persistence access.

- **Adapters:** translate external protocols and technologies into those ports and services. PEA Tracker uses REST, MCP, D1 and authenticated ingestion adapters.

Dependency direction matters: financial rules must not depend on MCP tool schemas or Cloudflare D1 query syntax. Infrastructure implements interfaces required by the application, rather than determining its rules.

### 4.3 The actual PEA Tracker architecture

The public repository documents a TypeScript/Hono application deployed to Cloudflare Workers, with shared domain/application services, REST and MCP adapters, repository ports and a Cloudflare D1 adapter. A separate Python/yfinance collector normalizes quotations and sends authenticated HTTPS batches to a distinct ingestion Worker; it does not connect directly to D1.

```text
REST client ─── REST adapter ──┐
AI client ───── MCP adapter ──┼── shared application/domain services
Owner browser ─ approval ────┘                 │
                                         repository ports
                                               │
                                         D1 adapter → D1

Python/yfinance collector → authenticated ingestion adapter
                                      │
                                application services
```

*Simplified responsibility diagram, not a complete deployment, OAuth or runtime sequence. The actual system separates the ingestion and financial-read Workers and their Access policies.*

Cloudflare Cron, together with durable dispatch receipts, coordinates the triggering of GitHub Actions collection workflows. These are operational components, not financial domain rules.

### 4.4 A concrete example: one valuation capability, multiple interfaces

Consider the request “What is my portfolio worth?” A REST handler or MCP tool adapter receives the request, checks the relevant input and authorization context, and calls application logic. That logic obtains holdings and market quotations through defined dependencies, applies the financial valuation rules and returns a structured result.

The adapter determines how to expose that result; it should not duplicate the calculation. This distinction matters because PEA Tracker separates historical V1 reads based on the original opening positions from V1.1 reads based on the current operational reference. Preserving those meanings is a business compatibility requirement, not a matter of formatting JSON.

The project also treats quotation provenance and freshness as data-quality concerns: a valuation must identify the selected provider and quote type, report freshness warnings and avoid silently converting currencies. Quotations for different instruments do **not** form an atomic market snapshot.

### 4.5 The financial journal makes boundaries more important

V1.1 adds transactions, dividends, fees, cash, calculated PRU and gains. Exact decimal representations help prevent the rounding errors that binary floating-point arithmetic can introduce into monetary calculations. Application/domain rules—not an MCP prompt—must determine whether a financial operation is valid.

The MCP interface exposes six proposal-preparation tools and one confirmation tool. Preparation stores an immutable expiring proposal; confirmation can record only a proposal separately approved by the exact owner in a protected browser flow. The permission boundary is enforced server-side. Ingestion credentials, portfolio-reading permissions and financial approval are separate concerns.

Here, an architectural boundary enforces a **security invariant** rather than merely organizing the code.

### 4.6 What was tested and what remains uncertain

The project records TypeScript contract tests for REST/MCP, synthetic financial cases, native local D1 persistence and migration checks, idempotency and restart behavior. V1.1 financial reads and MCP integration were verified in production through ChatGPT; the deployed service rejects anonymous MCP access.

Chapter 5 details the real-world validation of the financial-write workflow.

**Implementation references:** [REST application routing](https://github.com/damienSavoldelli/pea-tracker/blob/9342faa/src/app.ts), [MCP adapter and tool registration](https://github.com/damienSavoldelli/pea-tracker/blob/9342faa/src/adapters/mcp/handler.ts), [D1 financial transaction repository](https://github.com/damienSavoldelli/pea-tracker/blob/9342faa/src/adapters/d1/transactions.ts), and [financial domain projection](https://github.com/damienSavoldelli/pea-tracker/blob/9342faa/src/domain/cost-basis.ts).

### 4.7 Avoiding architecture for architecture's sake

Hexagonal boundaries add interfaces and testing work. They become valuable when an application serves multiple clients, needs to replace a persistence implementation, integrates external providers or enforces sensitive business rules. They do not justify adding DDD aggregates everywhere, CQRS, event sourcing or microservices without a concrete need.

For PEA Tracker, the useful boundary is straightforward: keep the real PEA safe, isolate external collection, preserve financial semantics, and allow MCP to remain a client adapter. At the end of V1.1.5, multi-portfolio and multi-provider capabilities belonged to the next stage of the project.

### 4.8 What hexagonal architecture changed in practice

In PEA Tracker, separating responsibilities lets REST, MCP and D1 evolve without rewriting the financial rules. It also makes testing more focused: start with business behavior, then check how the components work together. Authorization and idempotency remain server-side guarantees, regardless of what an AI assistant requests.

### Sources and references

**Architecture concepts**

- [Alistair Cockburn — Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture)

- [Martin Fowler — Patterns of Enterprise Application Architecture](https://martinfowler.com/books/eaa.html)

- [Cloudflare D1 documentation](https://developers.cloudflare.com/d1/)

**PEA Tracker implementation and validation**

- [README — Architecture](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#architecture)

- [Architecture baseline](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/INSTALL.md)

- [Financial MCP contract](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/tasks/2026_11/2026_11_21_financial-mcp/contract.md)

- [V1.1 validation](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.1.0-validation.md)

## Chapter 5 — From Feasibility Studies to Production: PoCs, Testing and Validation

### 5.1 A working demo is not proof of production readiness

A proof of concept (PoC) addresses a specific uncertainty: *can this integration work under defined conditions?* A passing unit test provides a different kind of evidence, as does a successful deployment. None, on its own, proves that I have completed the entire workflow successfully with my real data.

PEA Tracker connects financial data, cloud infrastructure and an AI interface through MCP. Confusing these levels of evidence could put the actual PEA at risk through incorrect positions, duplicate transactions or unauthorized financial changes.

### 5.2 A practical hierarchy of evidence

| Stage | Question answered | Typical evidence |
| - | - | - |
| Proposed | Is this worth exploring? | Requirements and assumptions |
| Feasibility studied | Are constraints and dependencies understood? | API documentation, quotas, pricing, licenses, threat review |
| PoC tested | Can the uncertain integration work in a narrow setting? | Reproducible focused experiment |
| Implemented | Does the feature exist in code? | Reviewed implementation and migrations |
| Locally tested | Does it pass targeted tests? | Unit/contract tests, local D1, synthetic scenarios |
| Integration tested | Do components cooperate under controlled conditions? | REST/MCP SDK, local workerd, signed synthetic approval |
| Deployed | Is the implementation running remotely? | Release/deployment record |
| Production validated | Did the intended real-world journey work? | My verification of the real workflow, production reads or an authorized operation and receipt |

These stages are not interchangeable. Record *what* was tested, *where*, *using which data*, and *who verified the result*.

### 5.3 Feasibility begins with constraints

Before adopting a major technology, PEA Tracker's decision process considers compatibility with the existing TypeScript/Hono, Workers and D1 architecture; API availability; quotas and costs; licenses and redistribution rights; authentication; data provenance and freshness; operational burden; and security boundaries.

PEA Tracker's initial technology choices were guided by the project's needs, known constraints and proportionate technical checks. That does not mean every choice followed an exhaustive comparison of alternatives.

For future enhancements, we follow a more explicit decision-making process: identify the constraints, assess practical feasibility and, where significant uncertainty remains, run a focused proof of concept (PoC) before committing to development.

A proposed solution should not be presented as technically validated without supporting evidence. We therefore distinguish between options that are **under consideration**, those with **conditional feasibility**, and those whose **feasibility has been validated**.

### 5.4 Case study: market-data ingestion and an HTTP 403 error

The Python/yfinance collector submits market quotations to a separately authenticated Cloudflare ingestion Worker. During integration, requests from the Python collector returned **HTTP 403**, while curl/JWT requests succeeded. The fix involved using **certifi** for TLS certificate handling and adjusting the Python User-Agent. An **HTTP 201** response, a persisted quotation and receipt, and a successful idempotent replay provided evidence that the corrected path worked.

One important limitation remains: the historical HTTP 403 error was **not conclusively linked** to Cloudflare error **1010**. The observed symptoms and successful fix are documented, but the suspected root cause remains unproven.

The broader debugging lesson is to isolate the failing boundary, compare controlled requests, make the smallest necessary change, and verify the persisted outcome—not just the HTTP status code.

### 5.5 Case study: OAuth and MCP interoperability

The project explored an early Auth0 PoC before adopting Cloudflare Access Managed OAuth. MCP client integration encountered configuration and client-registration difficulties; after redirect configuration was corrected, the tested synthetic MCP flow succeeded. The precise cause of the earlier client-registration failure remains unknown and should not be attributed to the redirect URI without evidence.

That does **not** automatically prove the complete token lifecycle, every permission scope or the security of future financial writes. Authentication, authorization, tool discovery and actual business behavior each require separate evidence.

### 5.6 Case study: D1 and the financial journal

The V1.1 validation record distinguishes local tests for exact arithmetic, rounding, chronology, idempotency and portfolio isolation from integration tests with native local D1, migrations, REST/OpenAPI, the official MCP SDK and synthetic signed browser approval.

The production rollout involved staged migrations, a protected import of the operational reference data, separate permissions and preservation of the historical V1 data. The documented V1.1 release was published on **21 November 2026**. I then verified **18 MCP tools**, gains in euros and estimated Modified Dietz performance directly in ChatGPT; anonymous MCP access was refused.

On 24 November 2026, after V1.1.4, I verified the nominal workflow in production using real data: preparation, independent browser approval, confirmation, one observed journal event and consistent rereads. Independent D1 reconciliation and production checks of replay, concurrency and failure recovery remain outstanding.

### 5.7 Operational validation: scheduling and observability

Automated quotation collection depends on more than a passing script. The repository documents work on GitHub Actions scheduling, dispatch through Cloudflare Cron, durable receipts, missing-cycle monitoring and verification of quotation persistence. A successful end-of-day collection cycle recorded on **20 November** provides evidence of collection, beyond the scheduler configuration alone.

A second lesson came from client-side tool discovery: one running client session still showed an old catalogue of eight tools after deployment, while I later verified all eighteen in ChatGPT. This showed that tool discovery was out of date, **not** that OAuth had failed. The underlying client-side caching mechanism was not independently diagnosed.

### 5.8 A lightweight validation checklist

For each important delivery, keep a short record of the intended behavior, critical assumptions, environment, synthetic versus real data, commands or evidence links, observed result, unresolved risks and next gate. Focus testing on the affected functionality rather than repeating an expensive full audit without a specific reason.

For financial changes, add explicit rollback/recovery and authorization gates. Do not initiate an artificial brokerage transaction simply to tick off a release checklist item. Wait for a natural, owner-authorized transaction when that is the safe production acceptance path.

For MCP, separately test unit contracts, SDK integration, the exposed catalogue and hosted journeys without prior identifiers. Distinguish server availability, authentication, authorization, a stale catalogue and the business outcome.

For sensitive forms, also test native browser behavior. In V1.1.4, HTTP tests supplied Origin explicitly, while the real POST sent `Origin: null` under `no-referrer`. The defect was reproduced in Chrome, which was also used to verify `strict-origin` without weakening Origin or CSRF checks.

### 5.9 What our tests actually establish

A PoC shows whether an approach works under limited conditions. A test confirms a specific behavior; a deployment shows that the code is running. Only the real workflow can establish production acceptance. Failed attempts and unanswered questions therefore belong in the retrospective alongside successful results.

### Sources and references

**General references**

- [Cloudflare Workers — Testing](https://developers.cloudflare.com/workers/testing/)

- [Cloudflare D1 — Local development](https://developers.cloudflare.com/d1/best-practices/local-development/)

- [GitHub Actions — Events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)

- [OAuth 2.0 — RFC 6749](https://www.rfc-editor.org/rfc/rfc6749)

**PEA Tracker implementation evidence**

- [V1.0 validation and incident RETEX](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.0.0-validation.md)

- [V1.1 validation — evidence matrix](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.1.0-validation.md)

- [OAuth interoperability evidence](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/tasks/2026_11/2026_11_08_oauth-authentication/interop-evidence.md)

- [Architecture and operational validation baseline](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/INSTALL.md)

## Chapter 6 — Securing MCP and Financial Operations: OAuth and Authorization

### 6.1 Authentication and authorization serve different purposes

**PEA Tracker is designed so that the language model never controls financial authorization.** The system keeps identity, permissions and human approval separate. **Authentication** establishes who is making a request; **authorization** determines what that identity is allowed to do. Signing in through OAuth does not, by itself, grant permission to ingest market data, modify financial records or administer the infrastructure. A prompt, tool description or model-generated argument is not proof of authorization.

**Implemented protection:** in production, PEA Tracker uses separate Workers for financial reads and market-data ingestion, protected by distinct Cloudflare Access policies and token audiences. Ingestion credentials do not grant portfolio administration rights. Financial writes use narrowly scoped permissions bound to the specific portfolio owner and require approval through a separately protected browser flow. The real-world financial-write workflow is detailed in Section 6.6.

### 6.2 OAuth: connecting an MCP client without expanding its privileges

Connecting to a remote MCP server involves several independently configured systems: the MCP host, the authorization service and the MCP resource server. Redirect URIs, token audiences, issuer validation and permission scopes must all be handled correctly.

The project initially explored Auth0 before adopting Cloudflare Access Managed OAuth. Configuration difficulties, including ChatGPT redirect settings, were documented; the tested synthetic MCP flow succeeded after correction. The exact cause of the earlier client-registration failure remains unknown. This demonstrates interoperability for that specific scenario, not comprehensive coverage of token renewal or revocation.

**V1.1.4 incident: audiences and trust boundaries.** Structured diagnostics without tokens or identities established that the Access assertion contained both expected audiences while the verifier required exactly one. Why the issuer supplied both remains unknown. Following temporary read-only recovery, the MCP admission check accepts only two audience configurations: the read audience alone or the exact known pair. Signature, issuer, time and owner checks remain in place. Audience membership grants no business permission, and the MCP channel cannot grant financial-operation approval. The browser channel still requires its exclusive approval audience.

A dedicated relay Worker forwards approval requests through a Service binding to the financial Worker, without D1 access or fabricating an identity. The backend retains its origin, CSRF, expiry and one-use checks. This isolation reduces the exposed surface, but has not been shown to resolve the underlying audience issuance behavior.

### 6.3 Server-side checks for every MCP request

**Security checks belong on the server, not in the tool description.** MCP tool arguments remain untrusted input, even when they are structured. The server must validate the request schema, caller identity, portfolio ownership and requested operation. Errors and logs must also be handled carefully to avoid exposing secrets or private financial data. None of these safeguards should depend on the model following instructions.

**Verified in production:** the financial MCP endpoint rejected an anonymous request with **HTTP 401**. This confirms that particular access-control boundary, but does not establish that every authorization scenario has been tested. Forbidden scopes, expired tokens and replay require separate checks; cross-portfolio access will need specific attention when multi-portfolio support is introduced.

**Real code example: authorizing an operation on the server.** The financial service does not simply trust the tool description or the intent expressed by the LLM.

```typescript
private authorize(principal: Principal | null, id: string, write: boolean): asserts principal is Principal {
    requirePermission(principal, 'portfolio:read');
    if (write) requirePermission(principal, 'portfolio:write');
    if (id !== this.binding.portfolio_id || principal.subject !== this.binding.owner_subject) throw new ApplicationError(403, 'portfolio_access_denied');
  }
```

Read permission is mandatory; a write additionally requires the corresponding permission. The requested portfolio and authenticated subject must match the authorized configuration. Otherwise the service denies access. This single-owner check complements authentication and does not replace independent approval. Source: [src/application/financial-mcp.ts:24–28](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/src/application/financial-mcp.ts#L24-L28).

### 6.4 Financial writes: prepare, approve, confirm

**V1.1 is designed to prevent an AI agent from recording a financial operation without independent approval.** The workflow has three steps:

1. A specialized `prepare_*` tool creates an immutable, expiring proposal without changing balances.

2. I review the exact proposal in a protected browser page, using Cloudflare Access authentication that is separate from the MCP request.

3. `confirm_financial_operation` may record only that exact approved proposal, with server-side checks and an idempotent receipt.

The model cannot approve its own proposal. A Boolean `approved: true`, a persuasive chat message or a tool annotation does not count as authorization. No MCP tool grants infrastructure administration or brokerage trading permissions. **PEA Tracker does not place orders with the broker.**

**Recovery boundary verified in local integration tests:** approval consumption takes place before the financial journal append; the two steps do not share a single atomic transaction. If an approval is consumed without a receipt being created, the system rejects automatic reconfirmation. Reconciliation is required before preparing a new proposal, to avoid duplicate entries. This behavior was tested with synthetic data; the nominal production workflow was subsequently accepted on 24 November; recovery remains locally tested only.

**Real code example: separating permissions across the two channels.** After verifying the MCP identity, the server assigns the following permissions:

```typescript
return this.owner(claims.sub, ['instruments:read', 'quotes:read', 'portfolio:read',
      ...(this.config.financialWritesEnabled ? ['portfolio:write' as const] : [])]);
```

The browser channel, after its own checks, receives a separate set:

```typescript
return this.owner(this.config.ownerSubject, ['portfolio:read', 'portfolio:approve']);
```

The portfolio\:write permission depends on writes being enabled; portfolio\:approve is never assigned to MCP. The browser can approve but receives no write permission. These excerpts illustrate permission separation, not the complete JWT, origin, CSRF, expiry and single-use checks described in this chapter. Sources: [src/adapters/auth/financial-access.ts:36–37](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/src/adapters/auth/financial-access.ts#L36-L37), [src/adapters/auth/financial-access.ts:49–49](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/src/adapters/auth/financial-access.ts#L49-L49).

### 6.5 Why these protections matter

These safeguards address specific risks: prompt injection through retrieved content, *confused-deputy* requests made under the wrong identity, leaked service tokens, repeated confirmations and approval of the wrong proposal. The design uses server-enforced permissions, separate token audiences, immutable proposals with expiry times, binding to the specific owner, audit receipts and idempotency.

These defenses reduce risk; they do not establish immunity. Logs should record decisions without exposing secrets. Changes to OAuth, Access or production permissions require explicit review and authorization.

Conventional API security remains essential. MCP adds an attack surface arising from dynamic tool selection and the model's interpretation of content. A valid identity does not guarantee that the proposed action matches the user's intent. Independent financial-write approval helps verify intent; injection risks require additional safeguards.

### 6.6 What has been verified—and what remains

**Implemented and tested locally:** the repository documents synthetic signed-approval tests and D1/REST/MCP integration tests.

**Observed on deployed services:** OAuth interoperability for the tested flow, enforced financial-read permissions and rejection of anonymous requests.

On 24 November 2026, after V1.1.4, I verified the nominal workflow in production using real data: preparation, independent browser approval, confirmation, one observed journal event and consistent rereads. Independent D1 reconciliation and production checks of replay, concurrency and failure recovery remain outstanding.

### 6.7 Keeping financial operations under human control

For financial operations, we separated three concerns: who the person is, what they are allowed to do and whether they explicitly approve the action. The assistant may prepare a proposal. The server enforces authorization and requires independent approval of that exact proposal by the owner through the protected browser flow before confirmation can lead to recording. All other validation checks remain applicable.

The safeguards and test results provide evidence for the scenarios actually verified, without implying absolute security. The owner validated the nominal workflow in production using real data on 24 November 2026. Replay, concurrency and failure recovery remain unverified in production; this acceptance does not justify creating an artificial brokerage transaction just to satisfy a checklist.

### Sources and references

**General references**

- [OAuth 2.0 — RFC 6749](https://www.rfc-editor.org/rfc/rfc6749)

- [OAuth 2.0 Security Best Current Practice — RFC 9700](https://www.rfc-editor.org/rfc/rfc9700)

- [MCP — Authorization](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)

- [Cloudflare Access — Secure MCP servers](https://developers.cloudflare.com/cloudflare-one/access-controls/ai-controls/secure-mcp-servers/)

**PEA Tracker — Security and Authorization Implementation**

- [PEA Tracker — Security and deployment boundaries](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#security-and-deployment-boundaries)

- [Financial MCP contract](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/tasks/2026_11/2026_11_21_financial-mcp/contract.md)

- [OAuth interoperability evidence](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/tasks/2026_11/2026_11_08_oauth-authentication/interop-evidence.md)

## Chapter 7 — Operating a Real Cloud Application: Workers, D1 and Data Collection

### 7.1 Even a Focused Application Requires Reliable Operations

A portfolio tracker loses much of its value if market prices stop updating without warning, historical records disappear after a restart, or a scheduled job reports success without saving any quotations. Operational reliability matters even when traffic is modest.

PEA Tracker runs its APIs on Cloudflare Workers, stores persistent data in **Cloudflare D1** (a managed relational database based on SQLite), and uses a Python/yfinance market-data collector orchestrated by GitHub Actions. Financial reads and data ingestion are handled by separately protected Workers.

### 7.2 Keep ingestion separate from reading

The collector retrieves market quotations, normalizes them and sends them to the ingestion API in authenticated HTTPS batches. It neither writes directly to D1 nor performs portfolio accounting. Read requests access stored quotations and financial records through the application services.

Separating these responsibilities limits privileges and makes failures easier to diagnose. Data retrieval, ingestion authorization, persistence and portfolio valuation can be examined independently. A successful collection run does not necessarily mean that every quotation is current or complete, so data provenance and timestamps remain essential.

### 7.3 Idempotency and restart-safe persistence

Automated jobs may be retried after a timeout or partial failure. The ingestion endpoint therefore needs to recognize batches it has already processed rather than insert duplicates. The project has tested receipts, repeated requests, native local D1 migrations and persistence across restarts. The same principle is especially important for financial-journal confirmations, where duplicate entries could have serious consequences.

Cloudflare D1 provides persistent storage; it is not an in-memory cache. Its SQL dialect, platform limits, migration procedures and backup and recovery options must be evaluated against actual usage. Local tests with Wrangler and D1 are valuable, but they do not establish how every operation will behave in the deployed environment.

### 7.4 Scheduling is an end-to-end concern

The project history documents limitations in GitHub Actions scheduling reliability, followed by a move toward **Cloudflare Cron with durable dispatch receipts** to trigger GitHub `workflow_dispatch`. Monitoring focuses on missing collection cycles rather than simply checking whether a scheduled trigger exists.

A market-close collection cycle completed successfully on **20 November 2026**, delivering 20 observations with none reported unavailable in the run summary. The missing-cycle monitor also completed successfully that day. Price freshness is assessed separately using quotation timestamps. Actual notification delivery, independent detection of a platform-wide outage and recovery drills have not yet been demonstrated.

### 7.5 Data quality, freshness and market limitations

The current data source is yfinance, an unofficial interface to Yahoo Finance data. Provider availability, reporting delays, symbol mapping, price adjustments and usage or redistribution terms all require attention. The application exposes the data provider, quotation type and freshness metadata. It does not present readings collected at different times as a single atomic snapshot.

Replacing yfinance with another provider remains **conditionally feasible**. Coverage, licensing, quotas, pricing, fallback options and operational complexity must be assessed first. Multi-provider support should not be presented as delivered before it has been implemented and tested.

### 7.6 Deployment and recovery

The V1.1 rollout included staged D1 migrations, retained recovery points, a controlled pause on writes during an authorized import of operational reference data, and preservation of the original V1 opening state. This illustrates a cautious release process: identify the changes, protect existing data, deploy incrementally and prepare a recovery path.

Local test results and production observations are documented separately. Cloudflare Workers and D1 limits, along with GitHub Actions quotas, should be reassessed as usage grows. The operational evidence described here does not establish latency, uptime or cost guarantees.

After changing MCP tools, refresh the client's MCP connector and verify the exposed names and descriptions before acceptance. V1.1.5 was deployed while the old catalogue persisted; refreshing the connector enabled the hosted journey. Start a new conversation if necessary rather than guessing missing identifiers.

### 7.7 Monitor outcomes, not just scheduled runs

A scheduled collection is not successful simply because it started. We need to check which observations arrived, retry without duplicates and distinguish fresh prices from stale data. For PEA Tracker, that matters more than adding layers of monitoring tools.

For a personal project, ease of operation is a product quality in its own right.

### Sources and references

**General references**

- [Cloudflare Workers documentation](https://developers.cloudflare.com/workers/)

- [Cloudflare D1 documentation](https://developers.cloudflare.com/d1/)

- [Cloudflare D1 platform limits](https://developers.cloudflare.com/d1/platform/limits/)

- [Cloudflare Workers Cron Triggers](https://developers.cloudflare.com/workers/configuration/cron-triggers/)

- [GitHub Actions — workflow_dispatch](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_dispatch)

- [yfinance repository](https://github.com/ranaroussi/yfinance)

**PEA Tracker — Architecture, Operations and Validation**

- [PEA Tracker — Architecture](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#architecture)

- [V1.0 validation](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.0.0-validation.md)

- [V1.1 validation](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.1.0-validation.md)

## Chapter 8 — AI-Assisted Software Engineering: Methods, Tools and Validation

### 8.1 AI assistance changes the workflow, not accountability

PEA Tracker was built using AI-assisted software engineering practices. Codex, Claude Code and the AI Driven Development (AIDD) framework are discussed here as development tools and workflow aids, **not as dependencies of the running financial application**.

AI assistants can suggest code, tests and documentation, but the developer remains accountable for architectural decisions, security, production access, financial accuracy and the interpretation of test evidence. A convincing answer or passing local tests do not constitute approval for a production deployment.

### 8.2 Start with bounded tasks and existing evidence

A well-defined task specifies the objective, existing architecture, relevant files, boundaries, tests and expected outcome. Before making changes, review the relevant project documentation and source code. Prefer small, end-to-end increments and targeted checks, reusing existing test evidence rather than rerunning the entire suite after every minor change.

While developing PEA Tracker, I found that overly broad investigations, large context windows and repeated test runs quickly consumed my Codex usage allowance. Keeping outputs concise, linking to existing evidence, compacting context and starting fresh sessions when needed made the workflow more efficient.

This is a lesson from my own development experience, **not a controlled benchmark of model providers**.

This approach follows **Spec-Driven Development** principles: specifications and contracts guide implementation. The V1.1 financial PRD and MCP contract define expected behavior and authorization boundaries.

**Example — The financial contract as a specification**

```markdown
5. The form grants approval only; it does not alter positions/cash. ChatGPT then
   calls confirmation with **only operation ID and fingerprint**. Server loads the
   immutable intent; caller cannot substitute amounts, fees, account or dates.
6. Atomic `approved → consumed` compare-and-set permits one append attempt.
   Existing journal receipt/CAS handles financial persistence and exact replay.
   A scheduled task has no browser-approval permission and cannot self-approve.
   It can only complete a specific operation already approved by the owner.
```

The contract separates approval from writing, defines the confirmation arguments and limits approval consumption. It provides a reference for implementation and tests, rather than proof of behavior by itself.

[contract.md — V1.1.5](https://github.com/damienSavoldelli/pea-tracker/blob/v1.1.5/aidd_docs/tasks/2026_11/2026_11_21_financial-mcp/contract.md)

### 8.3 AIDD as a Development Framework

AIDD offers structured development practices and project artifacts to support planning, implementation, validation and decision tracking. It serves a different purpose from MCP: **AIDD supports software delivery, while MCP connects AI clients to application capabilities at runtime.**

For a financial feature, a useful AIDD-style record captures the expected behavior, constraints, scope of the implementation, local test results, production approval checkpoint and outstanding uncertainties. Such documentation is valuable when it prevents omissions without creating unnecessary overhead.

**Context Engineering** means supplying relevant context to assistants. In V1.1.5, `AGENTS.md` indexes AIDD memory in `aidd_docs/memory/` and requires reading task-relevant documents. Rules, decisions and evidence are retained in Git for reuse across sessions.

**Example — Context selection and organization**

```markdown
## Memory Management

Project docs, memory, specs, and plans live in `aidd_docs/`.

In Codex, the Markdown links below are an index, not automatic imports. Explicitly
open and read task-relevant memory files before making decisions or editing files.
Follow their relevant links to authoritative documents; read `aidd_docs/INSTALL.md`
when architecture or release boundaries matter and `aidd_docs/memory/vcs.md` before
Git operations. Do not claim a document was loaded merely because it is linked.
In Claude Code, files already expanded through `@` imports need not be read again
unless their contents changed; explicitly read any additional task-relevant documents.
```

Partial tree of referenced documents:

```text
PEA Tracker/
├── AGENTS.md
└── aidd_docs/
    ├── INSTALL.md
    ├── GUIDELINES.md
    └── memory/
        ├── architecture.md
        ├── codebase-map.md
        ├── coding-assertions.md
        ├── ecosystem.md
        ├── project-brief.md
        ├── testing.md
        └── vcs.md
```

Links act as an index; actual loading depends on the task and each assistant's context mechanism.

[AGENTS.md — V1.1.5](https://github.com/damienSavoldelli/pea-tracker/blob/v1.1.5/AGENTS.md)

**AI-assisted development cycle**

```mermaid
flowchart TD
 A["Business need"] --> B["Spec-Driven Development: PRDs and contracts"]
 B --> C["Context Engineering: AGENTS.md and AIDD memory"]
 C --> D["AI-assisted development"]
 D --> E["Harness Engineering: tests, permissions, review"]
 E --> F["Human validation and authorized delivery"]
 F --> G["Knowledge capture: memory and lessons learned"]
 G -.-> C
```

A teaching model of the method: activities may overlap and evidence informs subsequent tasks.

### 8.4 Codex and Claude Code: Choosing the Right Tool for the Task

Coding assistants differ in model availability, terminal integration, context management, code-review features and pricing. Their relative strengths also change as products and subscription terms evolve. This guide makes **no claim that one assistant is universally superior**, or that every tool discussed was used to the same extent during PEA Tracker's development.

A meaningful future comparison would use the same repository tasks and acceptance criteria, while tracking active working time, token or usage limits, test results and the amount of human review required. Personal impressions alone are not a substitute for a controlled evaluation.

### 8.5 Multi-agent workflows and Git worktrees

Git worktrees allow parallel agents to work in separate directories, each associated with a branch. This can reduce file conflicts, but it also introduces coordination, merging and review overhead. A multi-agent workflow remains **a potential experiment** for PEA Tracker, not an established or production-validated practice.

It should first be tested on independent, low-risk tasks with clearly assigned responsibilities and acceptance tests. Parallel changes to financial migrations, authorization logic or the same domain files should be avoided unless there is a demonstrated benefit. Additional agents may also increase usage costs or consume quotas faster.

The V1.1.5 guidelines formalize **adaptive orchestration**: assess dependencies and coordination costs, delegate useful independent tasks, define deliverables and file ownership, then verify integration. These documented rules do not establish systematic parallel execution.

**Example — Delegation policy**

```markdown
## Adaptive orchestration and delegation

- At the start of each development slice, assess whether parallel agents or AIDD Orchestrator would improve delivery; consider dependencies, integration effort and coordination cost.
- Prefer one agent for simple or strongly sequential work. Delegate independent tasks to parallel Codex subagents only when the expected time or quality gain is concrete; do not multiply agents without that benefit.
- For complex work across components, dependencies or cross-validation, evaluate AIDD Orchestrator when available to organize responsibilities and integration. Direct delegation is sufficient when it meets the need; Orchestrator is not mandatory.
- Before delegation, define each agent's deliverable, dependencies and distinct file ownership. Keep shared-file edits sequential and coordinate changes to shared contracts before implementation.
- Keep the primary agent accountable for technical coherence, integration, tests and final validation. Review delegated results before treating the slice as complete.
```

The rules define delegation criteria, dependencies, file ownership and integration accountability.

[GUIDELINES.md — V1.1.5](https://github.com/damienSavoldelli/pea-tracker/blob/v1.1.5/aidd_docs/GUIDELINES.md)

**Adaptive orchestration**

```mermaid
flowchart TD
 A["Development task"] --> B{"Is parallel work justified?"}
 B -->|No| C["Single agent: sequential work"]
 B -->|Yes| D["Targeted delegation: distinct tasks and files"]
 D --> E["Agent A"]
 D --> F["Agent B"]
 D --> G["Agent C"]
 C --> H["Primary agent: integration, tests, review"]
 E --> H
 F --> H
 G --> H
 H --> I["Human validation"]
```

The parallel branch illustrates an option documented in V1.1.5.

### 8.6 Evidence, review and security

AI-generated code requires the same testing and security review as code written without AI assistance. Production secrets must never be included in prompts or committed to Git. Read-only investigation must remain distinct from sensitive operations—such as deployments, D1 writes, OAuth changes and restorations—that require explicit approval.

The V1.1 retrospective illustrates this distinction: even after deployment, financial write operations tested locally were not treated as equivalent to the first real, owner-approved write in production.

These practices are part of **Harness Engineering**: constraining agents through instructions, permissions, tests and human validation (Human-in-the-Loop). A Markdown instruction is not an enforced control. Evidence-Based Development distinguishes observed results, hypotheses and limitations.

**Example — Integration test with the official MCP SDK**

```typescript
const discovered = await client.callTool({ name: 'list_portfolios', arguments: {} });
expect(discovered.isError).not.toBe(true);
const result = discovered.structuredContent as { data: { id: string }[] };
const selected = result.data[0]!.id;
const opening = await f.openingService.get(portfolioReader);
expect(selected).not.toBe(opening.id);
expect((await client.callTool({ name: 'get_current_portfolio', arguments: { portfolio_id: selected } })).structuredContent)
  .toMatchObject({ portfolio_id: selected, journal: { version: 0 } });
for (const id of [opening.id, otherId]) expect(await client.callTool({ name: 'get_current_portfolio', arguments: { portfolio_id: id } }))
  .toMatchObject({ isError: true, content: [{ type: 'text', text: 'portfolio_access_denied' }] });
```

The synthetic test discovers the portfolio without a known identifier, uses the returned ID, verifies authorized reading and expects denial for incorrect or unauthorized IDs. This excerpt depends on the surrounding test fixture; it is neither a standalone program nor evidence of production validation.

[financial-mcp.test.ts — V1.1.5](https://github.com/damienSavoldelli/pea-tracker/blob/v1.1.5/tests/financial-mcp.test.ts)

### 8.7 Use AI without handing over engineering decisions

In this project, I found AI useful for investigating problems and implementing focused changes more quickly, while retaining responsibility for architectural decisions and checking the results. Tests remained targeted, decisions explicit and safeguards independent of the assistant.

New agents and orchestration frameworks remain optional proof-of-concept experiments, not mandatory additions to the application.

Two dimensions complement each other: designing an AI-integrated business solution (AI Solutions Architecture) and structuring AI-assisted software development (AI-Assisted Software Engineering). The first concerns the running product; the second its construction and validation.

- [Agent rules — V1.1.5](https://github.com/damienSavoldelli/pea-tracker/blob/v1.1.5/AGENTS.md)

- [Orchestration and validation — V1.1.5](https://github.com/damienSavoldelli/pea-tracker/blob/v1.1.5/aidd_docs/GUIDELINES.md)

- [Testing memory — V1.1.5](https://github.com/damienSavoldelli/pea-tracker/blob/v1.1.5/aidd_docs/memory/testing.md)

### Sources and references

**General references**

- [Git worktree documentation](https://git-scm.com/docs/git-worktree)

- [OpenAI Codex documentation](https://learn.chatgpt.com/docs/codex/cli)

- [Claude Code documentation](https://code.claude.com/docs/en/overview)

- [AI Driven Development framework](https://github.com/ai-driven-dev/framework)

**AI-Assisted Development and Lessons Learned from PEA Tracker**

- [PEA Tracker — Engineering practices](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#engineering-practices)

- [PEA Tracker — AI-assisted development with AIDD](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#ai-assisted-development-with-aidd)

- [V1.1 validation and RETEX](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.1.0-validation.md)

## Chapter 9 — Lessons Learned and Reusable Principles

### 9.1 Start with a Real Need

The initial need was to centralize my PEA data for easier AI-assisted monitoring and analysis. It gradually evolved toward financial management and decision support, without making the language model the source of financial truth. API-first design, hexagonal architecture, MCP and cloud infrastructure are means to support that evolution, not ends in themselves.

### 9.2 Keep the financial domain independent

Keep positions, cash balances, gains, financial-journal rules and authorization within server-side domain and application services. REST and MCP expose those same capabilities through different interfaces. A future dashboard or another AI client should not need to recreate the financial logic.

### 9.3 Preserve Existing Financial History

V1.1 did not invent past transactions to reconcile a later broker statement. Instead, it introduced an authorized, traceable operational reference while preserving the immutable V1 opening state. The broader lesson is straightforward: when historical evidence is incomplete, document the limitation rather than create a false sense of precision.

### 9.4 Be Precise About Validation

A proof of concept demonstrates a limited integration. Synthetic tests verify specific properties. Deployment shows that the code is running in the target environment. An end-to-end workflow observed and approved by the owner provides a different level of evidence.

The real-world validation described in Chapter 5 illustrates why these stages matter.

### 9.5 Enforce Security on the Server

An AI tool description cannot authorize a payment, financial transaction or database change. Authorization must be enforced server-side through least-privilege access, separate audiences, immutable proposals, independent approval, expiry, audit trails and idempotency. MCP makes a capability available to clients; it does not make that capability secure by itself.

This Security by Design approach establishes trust boundaries and permissions before exposing a business capability, then verifies safeguards with appropriate tests.

### 9.6 Operations and data provenance are product features

Market-data freshness, provider provenance, collection receipts, monitoring of scheduled runs and recovery procedures all affect how reliably users can interpret the information presented. Missing information must remain explicitly unknown. A stale quotation must never be silently presented as a current, authoritative market price.

### 9.7 Learn Incrementally Without Overengineering

At the end of V1.1.5, the roadmap included:

- V2.0: multi-portfolio and multi-provider foundations, and collector optimization.

- V2.1: MCP hardening and assessment against the OWASP MCP Top 10.

- V2.2: OHLCV, watchlists and indicators.

- V2.3: Trading Lab.

- V2.4: advanced analytics and a possible interface.

Parallel agents, alternative LLM clients and advanced workflows were optional experiments.

The transition from portfolio monitoring to financial management in V1.1 illustrates the value of these architectural choices. Keeping business rules independent of interfaces provides a foundation for progressively enriching analysis, investment decision support and, eventually, experimentation in Trading Lab, without rebuilding the entire application. These possibilities remain subject to feasibility and validation, with protection of the real portfolio as the priority.

### 9.8 What I would carry into the next project

For another AI-connected project, I would start with the business capabilities and the actual need. Interfaces would come next, with separate adapters and stronger tests wherever a mistake could have real consequences.

Document what has actually been observed, and keep the architecture proportionate to the problem it needs to solve.

I would also design discovery paths alongside business capabilities, then test actual agent autonomy, including the ability to discover authorized identifiers and complete intended workflows without manually supplied IDs or relaxed authorization checks.

PEA Tracker allowed me to explore two complementary dimensions of AI engineering: integrating business capabilities into a controlled AI environment and organizing agent-assisted development around specifications, context, controls and evidence. My main takeaway is that clear responsibility boundaries and meaningful validation matter more than the model's apparent autonomy.

### Sources and references

- [PEA Tracker — Project status](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#project-status)

- [PEA Tracker — Architecture](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#architecture)

- [V1.1 validation and RETEX](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.1.0-validation.md)

- [Project roadmap](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/roadmap.md)

## Chapter 10 — References and Further Reading

This bibliography separates independent technical and conceptual references from evidence specific to PEA Tracker's implementation. References cited within individual chapters are intentionally kept close to the discussions they support.

The external links and versioned MCP references were checked on 22 November 2026. Public GitHub accessibility and README anchors were independently checked without authentication. References repeated between chapters and this bibliography are intentional; no duplicate entries occur within this bibliography.

### Protocols and architecture

- [OpenAPI Specification](https://spec.openapis.org/oas/)

- [Model Context Protocol — Introduction](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro)

- [Model Context Protocol — Specification](https://modelcontextprotocol.io/specification/2025-11-25)

- [Alistair Cockburn — Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture)

- [Martin Fowler — Patterns of Enterprise Application Architecture](https://martinfowler.com/books/eaa.html)

### Cloud, security and data

- [Cloudflare Workers](https://developers.cloudflare.com/workers/)

- [Cloudflare D1](https://developers.cloudflare.com/d1/)

- [Cloudflare Access documentation](https://developers.cloudflare.com/cloudflare-one/)

- [OAuth 2.0 — RFC 6749](https://www.rfc-editor.org/rfc/rfc6749)

- [OAuth 2.0 Security Best Current Practice — RFC 9700](https://www.rfc-editor.org/rfc/rfc9700)

- [GitHub Actions](https://docs.github.com/en/actions)

- [yfinance](https://github.com/ranaroussi/yfinance)

### AI-assisted development

- [Git worktree](https://git-scm.com/docs/git-worktree)

- [Codex documentation](https://learn.chatgpt.com/docs/codex/cli)

- [Claude Code documentation](https://code.claude.com/docs/en/overview)

- [AIDD framework](https://github.com/ai-driven-dev/framework)

### Primary project evidence

- [PEA Tracker README — Architecture](https://github.com/damienSavoldelli/pea-tracker/blob/main/README.md#architecture)

- [Project installation and validation baseline](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/INSTALL.md)

- [V1.0 validation](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.0.0-validation.md)

- [V1.1 validation](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/releases/v1.1.0-validation.md)

- [Financial MCP contract](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/tasks/2026_11/2026_11_21_financial-mcp/contract.md)

- [OAuth interoperability evidence](https://github.com/damienSavoldelli/pea-tracker/blob/main/aidd_docs/tasks/2026_11/2026_11_08_oauth-authentication/interop-evidence.md)

- [V1.1.5 — MCP discovery and hosted acceptance](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/aidd_docs/releases/v1.1.5.md)

- [V1.1.4 — Authentication incident](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/aidd_docs/tasks/2026_11/2026_11_21_financial-mcp/authentication-incident-2026-11-24.md)

- [MCP coding assertions](https://github.com/damienSavoldelli/pea-tracker/blob/cc0b54b/aidd_docs/memory/coding-assertions.md)

This guide draws on the development of PEA Tracker and lessons learned through 24 November 2026. Personal data and sensitive production information have been excluded from publication.

- [OWASP MCP Top 10](https://owasp.org/www-project-mcp-top-10/) — security reference selected for the hardening work planned in V2.1.

---

<sub>This guide was written, reviewed, and edited by the author with the assistance of AI tools.</sub>
