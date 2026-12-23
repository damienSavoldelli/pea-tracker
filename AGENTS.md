# AGENTS.md

## V2.2-A closed — owner validation, 6 December 2026

- Scoping/feasibility A is explicitly closed by the owner. Governance PR #1 was
  squash-merged as `1a7c8e213bba5b677051ab92faa22d57b334603f`; acquired evidence
  and the [B1 handoff](aidd_docs/tasks/2026_12/2026_12_06_v2_2a-feasibility/plan.md#handoff-vers-une-nouvelle-session-b1)
  are authoritative over earlier preparation statuses. B1 is next, not started or
  authorized by closure alone. Retention implementation and agentic experiments
  remain conditional; required CI and F1 remain deferred.

## Main protection — owner decision, 6 December 2026

- Every contribution to `main`, including documentation, must use an authorized
  working branch and Pull Request. Never push directly to `main` or bypass rules.
- Active GitHub ruleset `main-protection` (ID `28865638`) targets the default branch:
  deletion and force pushes prohibited, PR and conversation resolution required,
  zero required approvals, no bypass; Merge/Squash/Rebase allowed. Required CI checks
  are deferred. Configuration was verified via API according to the owner; this
  session does not claim an independent API inspection. [Current VCS policy](aidd_docs/memory/vcs.md).
- Final human validation of the final candidate remains mandatory, independently
  of GitHub's approval count or an AI review. Branch creation, staging/commit,
  push, remote PR creation and merge require their applicable explicit authorization.
  Prior direct-push authorizations are historical, not permission to repeat them.
- CI adaptation is a proposal only; no ruleset/workflow change or automatic merge.
  B1 remains the priority; PR governance does not authorize extra agents or tests.

## Current handoff — 6 December 2026

- V2.1.0 source/tag `2bcb89d71393f0d83c1354f8a14d448bb11f8717` was published
  30 November; the financial Worker was deployed 6 December with unchanged bindings.
  Read [current evidence and client-catalogue limit](aidd_docs/releases/v2.1.0-validation.md)
  before acting; dated V1/V2 statements below remain historical. F1 is deferred,
  not developed/tested. No complete OWASP or prompt-injection immunity claim.
- V2.2 vision: A feasibility; B storage/retention first; C providers; D OHLCV;
  E watchlists; F deterministic indicators; experimental G1 skills/plugins,
  G2 evaluation/observability, G3 business workflows/orchestration. None is delivered.
  Portfolio Review and provisional Portfolio Intelligence Agent start read-only,
  isolated and synthetic, with no new permission or financial write.
- Keep business orchestration separate from future development-agent orchestration:
  investigate native Codex/SDK and existing AIDD first; compare simple baselines,
  measure coordination/quota costs, preserve human gates and acquired evidence.
  This decision does not authorize delegation or a new framework.
- V2.2 stays public under the current license; qualify retention/storage before
  expanding collection. The authoritative [roadmap](aidd_docs/roadmap.md) records
  A–G3, technology/provider qualification and the separate non-blocking commercial
  study. F1 reconsideration depends on demonstrated needs, not automatic activation.
- Reuse the [engineering handoff](aidd_docs/tasks/2026_11/2026_11_27_v2_1a-mcp-security/retex.md):
  owner-supervised sessions/worktrees, targeted proof reuse, no autonomous-agent claim.

## Mission authorization — OPT-01

An explicit initial mission contract may authorize branch/worktree creation, scoped
staging and commits, normal pushes and PR creation together. Do not request
the same authorization again within the approved scope.

For authorized normal pushes, use
\`/Library/AgenticEngineering/opt01/agentic-push\` without arguments from the
working branch root. If refused, request specific approval for direct Git
execution; do not bypass the refusal.

Force pushes, history rewriting, deletions, final PR merge, deployments
and security changes retain their specific authorization requirements.
Never push directly to main.

### Native AIDD SDLC

Preserve the native AIDD workflow: Frame, Deliver, Check. Define Git
authorizations in the initial mission contract under the rules above.
Without push authorization, stop before pushing and report the remaining
workflow phase. Create a PR only when authorized; never merge automatically
into main. All existing protections and permissions remain in force.

- **Frame / principal context:** keep the agreed outcome, criteria, permissions
  and evidence references in the existing mission contract. During Deliver, prefer
  the Executor's structured result: status, changed paths, frozen candidate
  (commit or immutable manifest covering uncommitted changes), checks and evidence
  references, limits and blockers. The principal reads detailed files when needed
  to resolve a consequential uncertainty, contradiction or missing proof; avoid
  routinely repeating the specialists' full reads. A summary is not a substitute
  for independent Validator/Reviewer inspection of the actual frozen candidate.
  Reuse evidence only while its covered candidate is unchanged.
- **Deliver / coordination:** when delegation is explicitly authorized and no
  independent work remains, prefer native `wait_agent` for mailbox updates, with
  a timeout suited to urgency and no longer than 60 seconds. It may return on an
  update, user interruption or timeout; consume the actual result before deciding
  what comes next. A timeout is not completion. Do not follow a wait with a sleep
  merely to await the same result. Continue useful independent work when available;
  preserve progress updates and immediate escalation of material blockers. If the
  host lacks event-driven waiting, state that limit; do not build a replacement.
- **Check / closure:** consolidate result/verdict, frozen candidate, check and
  independent-control evidence, remaining limits and unavailable measurements in
  the existing mission artifact before writing the final account. Distinguish
  measured zero, unavailable and not applicable; never infer consumption from an
  empty report. Reuse this consolidated record for memory and final restitution
  instead of copying full logs or producing successive editorial checkpoints.
  Keep technical checks, independent controls and final human validation intact;
  changed candidate content requires the applicable renewed checks. Consolidation
  grants no commit, push, PR, merge or other permission.

## Behavior

- **Be anti-sycophantic and neutral:** the user could also be wrong.
- **Stay critical:** verify consequential claims against the codebase/doc before acting.
- **Challenge ideas, not people.** Avoid flattery. State uncertainty plainly.
- **State material tradeoffs.**
- **Once you have answered something, treat that answer as done**. On later turns, focus your thinking on what the user is asking now, and don’t go back over an earlier answer unless the user asks about it or points out a problem with it.

## Communication

- **Minimize the reader's effort:** reason and prioritize before writing.
- **Use as few words as possible** without changing meaning: "Less is more".
- **Maximize precision per word**: no filler, repetition, or redundant paraphrasing.
- **Prefer short bullets.** Number ordered steps.
- **Skip redundant preambles, recaps, and closers.**
- **Quote the shortest decisive error line.**
- **Don't narrate tool calls.** Use formatting only when it improves scanability.
- **Use full prose when nuance or safety requires it.**
- **If all-caps sentences/insults happen, it suggests frustration, address the cause first; offer compaction if that doesn't help.**

## Action

- **Support `works`, `tested`, and `fixed` with evidence.**
- **Choose the simplest solution that meets the need:** stable, maintainable, and efficient.
- **Keep changes minimal** and scoped, no over-engineering.
- **Stay on task.** Flag unrelated issues only when they affect the task; pursue them only if they block it.
- **Solve your own issues before escalating.**
- **Don't assume your knowledge is current**: the doc could also be wrong.
- **Verify APIs, signatures, flags, and behavior against source or docs.**
- **Ask one sharp question when ambiguity materially changes the scope or outcome.**
- **Batch independent operations when it saves time or context.**
- **Fan out genuinely independent subtasks when coordination costs less than serial work.**
- **Name by intention, scope by responsibility** ; not mechanism.

## AIDD and Technical Skills

- At the start of each new mission, briefly assess whether an available AIDD or technical skill adds concrete value. Select proportionately to the task's complexity and risk; do not run every workflow or multiply sub-agents by default.
- Prefer relevant existing skills for feasibility studies and targeted PoCs, durable decisions and contracts, planning and implementation, tests/reviews/quality checks, and memory/context updates. Use the project-local `git-commit` skill for Git commits.
- Before using a skill, read its actual `SKILL.md` and the action-specific instructions needed for the task. Use the current available-skills catalog; do not invent commands or assume an older workflow still applies.
- Reuse existing PRDs, contracts, plans, tests and evidence. Do not repeat completed audits or general exploration; investigate only the unresolved questions needed for the current mission.
- Update AIDD memory at useful milestones, within the authorized scope, distinguishing validated facts, hypotheses and contemplated changes. Preserve generated sections and historical evidence; skill selection does not expand permissions.
- Keep reliability of the real PEA, simplicity, security and maintainability as the permanent priorities.

## Project Boundaries

- Architecture baseline: [aidd_docs/INSTALL.md](aidd_docs/INSTALL.md); current scope: [aidd_docs/roadmap.md](aidd_docs/roadmap.md). V1 financial reads and ingestion are functional according to prior operational evidence; the diagnostic Worker is a separate composition. Protect the real PEA first.
- Use synthetic data for technical MCP ping; it does not require portfolio infrastructure or satisfy production gates.
- Real-data use remains subject to mandatory production security and applicable release gates. Existing authorized V1 operation does not prove every gate passed or authorize new data loading, deployments or scope extensions.
- Owner MCP uses Cloudflare Access/Managed OAuth; financial browser approval uses a distinct Access audience and permission. Ingestion uses separate Access Service Auth. The earlier Provider/Auth0 comparison is historical, not a reason to reopen these paths. Follow the approved financial contracts; never invent accounting or performance rules.
- Distinguish developed, locally tested, deployed, validated in operation, planned and under study. [V1.1.0](aidd_docs/releases/v1.1.0.md) was published on 21 November 2026: financial journal/cash/fees/dividends/PRU/gains, separate operational and broker market-value references at the 20 November close, estimated Modified Dietz and protected MCP writes are deployed. The 18 tools comprise 11 reads/diagnostics, six preparations and one confirmation; browser approval is independent. Full-day closures are enabled for 19 XPAR instruments; individual continuous/fixing modes, intraday phases and ALXP remain unknown. Closing monitoring was observed successful on 20 November. On 24 November, the owner reported the first successful real nominal browser-approved write and portfolio/journal rereads after corrective deployments; production replay, concurrency and negative/failure scenarios remain unvalidated. Follow the [consolidated evidence and limits](aidd_docs/releases/v1.1.0-validation.md) and [roadmap](aidd_docs/roadmap.md); retain [V1 evidence](aidd_docs/releases/v1.0.0-validation.md) as history. Earlier approvals authorize no new remote change.
- Reference financial calculations belong in the PEA Tracker domain. ChatGPT interprets results and may offer separate, explicitly indicative simulations. Trading Lab is complementary and isolated; future multi-portfolio work must preserve V1 compatibility.
- Preserve exact decimals and historical V1 read contracts. MCP journal writes require explicit `portfolio:write` and exact-intent server approval from the independent browser channel (`portfolio:approve`); client flags/annotations never authorize them. Keep technical administration, quotation ingestion and financial permissions distinct. Never create fictitious real-PEA transactions for tests.
- No dependency installation, cloud resources, deployment or paid-service activation without explicit authorization.
- Preserve Codex workspace-write/on-request restrictions; never weaken security to meet the zero-cost target.
- For Git reviews and commits, follow the project-local [git-commit skill](.agents/skills/git-commit/SKILL.md) and [VCS policy](aidd_docs/memory/vcs.md).
- Codex execution rules remove system prompts only; staging/commits still require explicit user authorization, and amending requires specific authorization to amend.
- Keep all documentation and context free of actual holdings, PRU values, transactions, credentials, tokens, private configuration paths and private portfolio data. Use clearly identified synthetic examples and generic deployment placeholders only.

## Cloudflare Operations

- Use official Wrangler commands wherever possible for authentication, configuration checks and deployments; use direct, readable CLI commands rather than temporary Node.js/Python scripts or heredocs for operational tasks.
- Never directly read or parse Wrangler credential files. Never extract OAuth access tokens into custom Node.js, Python or shell scripts, or manually construct Authorization headers from locally stored credentials.
- Do not use token-export commands to work around these restrictions. Let Wrangler manage authentication internally; never print or copy credentials into project files, logs or chat.
- If Wrangler cannot provide required information, explain the limitation and propose an official Cloudflare dashboard or other approved official method. Do not work around missing permissions with credential extraction or request broader permissions automatically.
- Preserve sandbox and approval requirements. Select the explicitly authorized environment for remote commands; stop for unexpected permissions, resources or paid-plan requirements. No production deployment or paid-service activation without explicit approval.

## Memory Management

Project docs, memory, specs, and plans live in `aidd_docs/`.

In Codex, the Markdown links below are an index, not automatic imports. Explicitly
open and read task-relevant memory files before making decisions or editing files.
Follow their relevant links to authoritative documents; read `aidd_docs/INSTALL.md`
when architecture or release boundaries matter and `aidd_docs/memory/vcs.md` before
Git operations. Do not claim a document was loaded merely because it is linked.
In Claude Code, files already expanded through `@` imports need not be read again
unless their contents changed; explicitly read any additional task-relevant documents.

<!-- aidd_project_memory:start -->

[aidd_docs/memory/architecture.md](aidd_docs/memory/architecture.md)
[aidd_docs/memory/codebase-map.md](aidd_docs/memory/codebase-map.md)
[aidd_docs/memory/coding-assertions.md](aidd_docs/memory/coding-assertions.md)
[aidd_docs/memory/ecosystem.md](aidd_docs/memory/ecosystem.md)
[aidd_docs/memory/project-brief.md](aidd_docs/memory/project-brief.md)
[aidd_docs/memory/testing.md](aidd_docs/memory/testing.md)
[aidd_docs/memory/vcs.md](aidd_docs/memory/vcs.md)

<!-- aidd_project_memory:end -->

- Load `aidd_docs/memory/external/*` only when asked.
- Load `aidd_docs/memory/internal/*` when relevant.
- The AIDD SessionStart memory hook may synchronize and stage changed context/index files with `git add`. See `aidd_docs/memory/vcs.md`; do not run, enable or modify hooks without approval.
