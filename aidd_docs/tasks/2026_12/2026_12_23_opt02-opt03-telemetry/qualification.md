# OPT-02 / OPT-03 — explicit Codex telemetry context

23 December 2026. **P0 closed by the owner as qualified within its prospective
scope**, on `fix/opt02-opt03-telemetry-attribution`. The acquired results below
supersede the intermediate blocked statuses retained as history. Local commit
authorized; no push or PR. This closure does not close B2.4 or qualify full
subagent lifecycle coverage.

## Accepted evidence and remaining scope

- **6/6 synthetic tests passed**, reused without rerun.
- **8/8 existing P0.5 responses collected**, four principal and four child,
  with eight unique identities in both the native ledger and enriched report;
  no missing/extra identity or double counting.
- **6/6 calls after their respective declarations correctly attributed**:
  four principal and two child calls, bound to the explicit qualification task
  and matching declared worktree.
- **2/2 earlier child calls correctly marked unknown**, without inferred
  inheritance or historical reassignment. Their timestamps are recorded below.
- Observed metadata stays distinct from declared context: the principal's
  observed branch is `main`, while its declared branch is the dedicated
  correction branch. Child observed/declared branches agree.

Coverage is prospective from each thread's explicit declaration. Native ingestion
must make usage records available before reporting; the local enriched report
does not ingest and remains distinct from native AIDD reports. Git/worktree
context is a declaration-time snapshot and requires redeclaration after a switch.
Claude pass-through is synthetically tested, not live-qualified here.

**Future improvement, not implemented:** cover the full subagent lifecycle,
including calls made before its explicit declaration. Define an explicit,
verifiable context-binding mechanism for that initial interval; retain unknown
states where evidence is absent. This closure authorizes no implicit inheritance,
backdating, implementation, additional test or experiment.

## Acquired diagnosis reused

Codex session/turn cwd remains the host directory, independently of shell commands
executed in another worktree. AIDD records that cwd and the session's Git branch.
Its installed session declaration resolver reads only `CLAUDE_CODE_SESSION_ID`.
A declaration on the B2.4 branch therefore does not bind the Codex session whose
observed branch is main. This implementation does not repeat that investigation.

The previous targeted extraction found 58 distinct response identities and 58
matching ledger entries in the original 12:33–12:41 Paris interval. The original
56-count observation remains unexplained; delayed ingestion is only a hypothesis.
No historical reassignment or ingestion was performed for this correction.

## Local implementation

[`scripts/telemetry-context.cjs`](../../../../scripts/telemetry-context.cjs) provides
an opt-in declaration and report extension. It does not patch, import or execute
the installed global package. Existing hooks and native reports remain unchanged.
It reuses the native telemetry directory, Git helpers and consent decision rules;
consent is checked without the hook's consent-closing side effect.

`declare` verifies the runtime `CODEX_THREAD_ID` against the rollout's
`session_meta.id` and filename, under the configured Codex sessions directory.
It verifies the explicitly selected Git worktree root and captures branch, HEAD,
worktree Git directory and shared Git directory. Detached HEAD is represented by
a null branch. No session identity is inferred from cwd or a parent's identity.
This verifies local runtime consistency, not a tamper-resistant identity boundary.

Declarations are append-only in a separate `bindings/codex-contexts-v1.jsonl`
within the native telemetry directory. They contain private local paths and must
stay outside version control. An exclusive file lock refuses concurrent writers;
an abandoned lock requires explicit inspection and manual resolution. No stale
lock is automatically removed. Invalid declarations fail explicitly.

Each declaration applies from its creation timestamp until the next declaration
for that thread; the CLI has no backdating option. Conflicting declarations at
the same timestamp are ambiguous. A branch/worktree switch requires a new
declaration. Captured context is a declaration-time snapshot, not proof of each
later shell command's actual directory or branch.

`report` enriches the existing ledger, which remains the source of usage counters.
It joins Codex response identities to supplied rollout usage records, verifies
thread/session/timestamp consistency and exposes both observed metadata and the
declared context. Children need their own declarations; their supplied parent
metadata chain must establish the root session, including for nested children.
Missing evidence/declarations produce `unknown`; conflicts produce `ambiguous`.
No automatic parent task inheritance or task inference from historical text.

Repeated identical `(tool, response identity)` entries count once; conflicting
ledger duplicates stop reporting. Claude Code ledger fields pass through unchanged
with an explicit native-attribution marker. This extension does not recompute
Claude's native task resolver. Output is deterministic for unchanged inputs and
never writes the native ledger or binding histories.

## Usage

Run these opt-in commands from the dedicated working checkout. Paths below are
generic placeholders, not actual private paths. Do not invent or override
`CODEX_THREAD_ID`: if the runtime does not expose a matching identity, declaration
is blocked. Each child runs its own declaration with its own verified rollout.

```sh
node scripts/telemetry-context.cjs declare --rollout /local/codex/sessions/rollout-THREAD.jsonl --task SYNTHETIC-TASK --worktree /local/worktree
node scripts/telemetry-context.cjs report --ledger /local/aidd/ledger/YYYY-MM-DD.jsonl --rollout /local/codex/sessions/rollout-ROOT.jsonl --rollout /local/codex/sessions/rollout-CHILD.jsonl --from 2026-12-24T10:00:00Z --until 2026-12-24T11:00:00Z
```

Both commands accept `--store /local/private/codex-contexts-v1.jsonl` for an explicit
sidecar location. Report intervals are half-open UTC intervals. Supply the root
and each relevant descendant rollout; reporting reads only context/usage events
from those files, without decoding message bodies. JSONL output includes local
metadata and must not be copied into public evidence unredacted.

## Targeted qualification

`node --test tests/telemetry-context.test.cjs`: **6 tests passed, 0 failed**,
one execution, approximately 0.77 seconds. All fixtures are synthetic and disposable:
local Git repository/worktree, native-format consent, Codex rollouts and ledger.

- Verified runtime identity, mismatches/missing identity, consent refusal, captured
  worktree versus observed cwd/branch, declaration before session refusal.
- Temporal start boundary, prior calls unbound, redeclaration, session/worktree
  isolation, no parent task inheritance, explicit child binding and nested chain.
- Claude pass-through, response identity preservation, counters unchanged,
  duplicate suppression, deterministic repeated reports and no native ledger write.
- Conflicting declarations/usage, missing rollout evidence, mismatched rollout
  identity and forbidden CLI backdating.

At this synthetic-only checkpoint, no production activation or live declaration
was performed. No claim of automatic
native AIDD report correction, live Codex/Claude interoperability qualification,
or exact recovery of historical task/worktree associations. No B2.1–B2.4 retest.

## P0.5 — single live experiment, blocked

23 December 2026. This later experiment supersedes the earlier absence of live
declarations above; it does not change the acquired six synthetic test results.
Task: `OPT-02-OPT-03-P0.5-qualification`, separate from B2.4 and OPT development.
Both runtime identities matched their own Codex rollout metadata; both explicit
declarations succeeded against the current worktree on the dedicated correction
branch. The private declaration sidecar and result summary are in local temporary
storage, outside version control.

- Principal declaration: **15:19:53.724 UTC**. Observed session branch: `main`;
  declared branch: `fix/opt02-opt03-telemetry-attribution`.
- Exactly one child, spawned with `fork_turns: none`; its declaration succeeded
  at **15:20:17.186 UTC**. Observed and declared branches both matched the dedicated
  correction branch. Both declarations captured the expected worktree root.
- Child operation: one read-only `git branch --show-current`, returning that branch.
- Exactly one metric extraction via the local report, interval
  **[15:19:53.724, 15:20:49.192) UTC**: **zero native ledger entries**, zero output
  response identities. No attribution rows existed for either principal or child.

**Blocker:** the existing native ledger supplied no calls in the experiment's
window. The observed/declared distinction is established in the declarations,
but call attribution and absence of double counting on live calls remain
**unqualified**; an empty report is not evidence that these work end to end.
No assertion is made about why the ledger lacked those entries. No ingestion,
historical reassignment, second extraction, corrective loop, synthetic-test rerun,
global package change, model/effort change or remote operation was performed.
P0.5 stops at this blocker; no commit, push or PR.

## P0.7 — authorized incremental ingestion blocked

23 December 2026. The owner authorized one native incremental invocation of
`aidd telemetry ingest --quiet`, followed by one report on the existing P0.5
window. The invocation exited **1** with `EPERM: operation not permitted, chmod`
on the native telemetry ledger directory, outside the writable workspace.
This establishes a filesystem permission blocker, not a collector attribution
defect. No claim is made that the failed command had no partial effects.

Per the explicit stop-on-failure instruction, no escalation, second ingestion,
targeted report, reconstruction, experiment or test followed. The eight existing
P0.5 responses remain the expected qualification set; their native ingestion,
live attribution and absence of double counting remain unqualified. Hooks,
collector, configuration, model and effort were not changed. No commit, push or PR.

## P0.7 follow-up — acquired collection and temporal qualification

The owner subsequently executed `aidd telemetry ingest --quiet` manually from
the macOS terminal and supplied exit code **0**. The requested single local
report reused the original P0.5 interval **[15:19:53.724, 15:20:49.192) UTC**:
eight native entries, eight unique response identities and eight report rows;
zero missing/extra identities and no double counting. No new ingestion was run
by the agent for that report.

All four principal calls were explicitly bound to
`OPT-02-OPT-03-P0.5-qualification` and the declared worktree. Two child calls
were bound to the same task/worktree; two remained unknown. The initial
all-eight attribution verdict was therefore incomplete. The subsequent targeted
timestamp comparison established the prospective boundary exactly:

| Child event | UTC timestamp | Enriched attribution |
| --- | --- | --- |
| First call | 15:20:11.849 | Unknown: no explicit declaration yet |
| Second call | 15:20:17.086 | Unknown: no explicit declaration yet |
| Explicit declaration | 15:20:17.186 | Starts prospective scope |
| Third call | 15:20:19.953 | Declared task/worktree |
| Fourth call | 15:20:24.610 | Declared task/worktree |

No additional attribution anomaly was demonstrated. The owner accepted this as
**P0 qualified prospectively**: six eligible calls attributed, two earlier calls
correctly unknown. All results are reused; this documentary closure runs no new
audit, test, report, agent or ingestion and changes no implementation, hooks,
global package, configuration, model, effort or permissions. Protected-main
human validation and PR requirements remain applicable to any later integration.
