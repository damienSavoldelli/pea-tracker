# VCS

## B1 closure documentary scope — 20 December 2026

B1 is closed and B2 prepared; earlier B1-priority statuses below are historical.
The owner authorizes local Git inspection, dedicated documentary branch creation
and scoped AIDD/roadmap edits only. Base verified locally:
`759c7ac03a7c47e758d2833bf2eae0515cdda3ef`, clean main at start; branch
`docs/v2.2-b1-closure-b2-plan`. No staging, commit, push, remote access or PR creation
is authorized at this stage. Final human validation and protected-main PR policy
remain mandatory. [Current preparation](../tasks/2026_12/2026_12_20_v2_2b-migration/plan.md).

## First protected-main PR integrated — 6 December 2026

[PR #1](https://github.com/damienSavoldelli/pea-tracker/pull/1) was explicitly
owner-validated and squash-merged as `1a7c8e213bba5b677051ab92faa22d57b334603f`.
The integration session independently read the active ruleset before/after merge,
proved candidate/tree equivalence, fast-forwarded local main and removed the work
branch locally/remotely. The following owner-reported configuration snapshot is
retained historically; [acquired evidence and cleanup caveat](../tasks/2026_12/2026_12_06_v2_2a-feasibility/orchestration.md#7-retex-acquis--première-pr-documentaire)
record the later verification. No approval or merge permission carries into another PR.

## Active main protection — 6 December 2026

Owner decision: all contributions to `main`, including documentation, go through
an authorized working branch and PR. No direct push, bypass or automatic merge.
The owner reports API verification of active ruleset `main-protection`, ID
`28865638`; this session did not independently query GitHub. Earlier direct-push
permissions and observations are historical and do not override this decision.

| Effective setting reported by the owner | Value |
| --- | --- |
| Target | Default branch, currently `main` |
| Enforcement | Active |
| Deletion / force push | Prohibited |
| Pull Request / conversation resolution | Required |
| Required approving reviews | 0 |
| Bypass actors | None |
| Allowed merge methods | Merge, Squash, Rebase |
| Required CI checks | Deferred, not configured by this decision |

Final human validation remains a process gate on the exact candidate SHA and target
base, despite zero GitHub-required approvals. An AI verdict is advisory. If the owner
is also the PR author, record the human decision explicitly in the PR; do not claim
a second independent person's approval or manufacture one through a bot. Resolve
conversations only after their findings are handled or explicitly arbitrated.
New commits or conflict resolutions require renewed validation of the affected diff.

Creating branches, staging/committing, pushing a working branch, creating a remote
PR and merging each require explicit authority covering the action. Do not retry a
rule-rejected push by changing identity, permissions or configuration. Documentation
prepared in a working tree on `main` must move to an authorized working branch
before committing; preserve existing changes, without reset/stash/discard by default.
No branch, commit or PR is created merely to document this rule.

[First documentary PR and proposed CI adaptation](../tasks/2026_12/2026_12_06_v2_2a-feasibility/orchestration.md#6-décision-courante--main-protection-et-première-pr-documentaire).
B1 remains first; its documentation follows the branch/PR path without requiring
new agents, new CI or an extra independent approver at this stage.

## Setup

- GitHub repository: `damienSavoldelli/pea-tracker`; main branch: `main`.
- Public source, private financial data. Collector/monitor workflows are dispatch-only and guard jobs to `main`; Cloudflare schedules their execution. Local branch work does not change automation or deploy a Worker. See the [collector guide](../../collector/README.md) and [V1 acceptance](../releases/v1.0.0-validation.md).
- No issue tracker integration or repository commit hook is recorded by the existing project context; this refresh did not inspect machine-local hook configuration. Plugin SessionStart behavior is separate; see below. Dispatch acceptance does not prove collection; existing operational evidence is linked above, not rerun for documentation.

## Conventions

- Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `type(scope): imperative description`; use `!` and a `BREAKING CHANGE:` footer for breaking changes.
- Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `ci`, `build`, `perf`, `revert`. Use a scope when it clarifies the affected area.
- Scopes: `aidd` for project context; `architecture` for the baseline; `api`, `mcp`, `auth`, `portfolio`, `decimal`, `collector`, `db`, `ops`, `ci` for their corresponding work when it exists.
- Synthetic example: `docs(aidd): clarify memory loading and approval rules`.
- No branch-naming standard is established. Create branches only when instructed.
- V1.1 documentary preparation uses the explicitly authorized local branch `feat/v1.1-financial-management`, created from the expected local V1 `main` base. This choice does not establish a general naming convention or authorize a future branch, commit, merge or push.

## Direct Git execution

- Use the installed `git-commit` skill for Conventional Commits and logical grouping; execute direct Git CLI commands, except for authorized normal pushes through the protected OPT-01 launcher.
- Do not generate temporary Node.js or Python scripts to orchestrate Git. Do not wrap Git commands in `node -e`, heredocs, shell scripts or subprocess calls unless the owner explicitly requests it.
- Run each command separately and transparently, in this order; staging and committing still require explicit approval:

1. `git status`
2. `git diff --check`
3. `git diff`
4. `git add -- <explicitly approved files>`
5. `git diff --cached --check`
6. `git diff --cached`
7. `git commit -m "<conventional commit message>"`

- Keep security checks proportional to the change and separate from Git operations. Never hide staging or commits inside a validation script.
- Preserve sandbox restrictions and approval policy; request normal escalation when required, never work around it. Normal pushes may be covered by an explicit mission contract. No automatic deployment.

## Approval boundaries

- V1.1.5 publication on 24 November 2026 was explicitly authorized: corrective
  commit `1414b5a`, merge/deployed source `254c731`, followed by a documentation
  commit on `main` and annotated tag `v1.1.5`. The deployed Worker version is
  `d4acd260-8532-43da-9ead-5320ab006725`; no V2 branch/worktree was changed.
  See [release evidence](../releases/v1.1.5.md). This scoped authorization grants
  no future release/deployment or financial operation.
- Intentional staging, commits and pushes each require explicit user authorization covering that action. These authorizations may be grouped in one explicit mission contract. Do not request them again within its scope. Permission to edit, validate or commit alone does not imply permission to push.
- Production or non-production deployments, cloud-resource creation, paid-service activation and release publication require explicit approval for the specific action; a commit, push, merge or architecture approval is insufficient.
- Prior publication/deployment approvals are historical and operation-specific, not standing permission for future remote commands. A local tracking ref is cached evidence, not a fresh remote check; do not fetch/pull/push merely to synchronize documentation. V1.0.0 and [V1.1.0](../releases/v1.1.0.md) are published; `v1.1.0` points to merge `c6e7dee`. Future commits, pushes, tags/releases and deployments each require their applicable explicit authorization. Preserve the [remaining V1.1 acceptance limits](../releases/v1.1.0-validation.md); this documentary update does not authorize retagging or release edits.
- Inspect `git status --short`, `git diff` and `git diff --cached` before authorized Git writes. Report unexpected staged changes; do not stage, unstage or discard them without approval.

## AIDD SessionStart hook

- The inspected AIDD Context plugin registers SessionStart to run `hooks/update_memory.js` without tool arguments.
- In that automatic mode, if synchronization changes context blocks or the memory README index, the script invokes `git add` for the files it changed. It does not commit or push. Already-current files are not staged by this path.
- Invocation with named tools skips the script's staging branch, but still rewrites context files. This describes inspected behavior, not authorization to run it.
- This is plugin behavior, not a repository Git hook. Its installation does not prove that it runs in every host/session. Do not enable, modify or invoke hooks without approval.
- When reviewing unexpected index changes, consider SessionStart synchronization; report the changes and preserve the index until the owner authorizes a correction.
