# KIT-02A — AEE local adoption

Status: installed and locally validated, 2026-12-24. Ready for a separately
authorized KIT-02B mission; no B2.4 development or B2.5 operation started.

## Contract and result

Adopt AEE `0.1.0-rc.1` in the existing B2.4 worktree within 15 minutes. Preserve
uncommitted work, native permissions, hooks, instructions, profiles and telemetry.
No source-repository edit, global change, model/effort change, paid API, production
access, dependency installation, commit, push or PR. No additional agent launched.
The focused lifecycle guide and existing qualification evidence sufficed; no skill
workflow, new research or historical test rerun was needed.

- Installed through supported `scripts/aee.py install --project ... --config ...`,
  after the identical explicit-config dry-run reported writes only inside `.aee/`
  and no removals. No blocking collision or existing unmanaged `.aee` was found.
- Configured: `mode=native`, `harness=codex`, `methodology=aidd`.
  `telemetry=false`, `rtk=false`, `contextMode=false`.
- Existing native AIDD roles and telemetry hooks retained. No duplicate role
  registration, telemetry collector, hook or instruction entry point added.
  Programmatic runner and optional extensions are packaged but inactive.
- Existing project controls take precedence; AEE's own AGENTS.md is kit-internal
  source guidance, not a replacement for the project's instructions.

## Evidence and limits

Reused KIT-01A foundation, KIT-01B integration and KIT-01C lifecycle qualification.
Source candidate verification matched all 109 files and manifest SHA-256
`46a292ca13e597882097bcb86cd64c1ebae5035c7487aca7e7a9cc146a96194d`.
No historical suite was rerun. Source checkout was clean on inspection.

Installed-copy commands, run from the project root, both passed:

```sh
python3 .aee/kit/scripts/aee.py validate --project .
python3 .aee/kit/scripts/aee.py status --project .
```

Both returned version `0.1.0-rc.1`, `changed=[]`, and native activation
`manual; not diagnosed`. Installed manifest SHA-256:
`89dc5903b53b97a9530ce89c24b42b89762c6fb5de9859a441b884036cf95b89`.
The `.aee` directory is mode `0700`; its own ignore file excludes installed state.

Preservation comparison passed for 58 files and 15 directories: the three dirty
B2.4 documents, project instruction/ignore files, `.codex` and `.agents` content
and permissions. HEAD stayed `5284d7defa18f514ced2f1dd47e2a045d4afcf38` on
`feat/v2.2-b2.4-migration-preparation`. Unstaged binary-diff SHA-256 stayed
`2928e55e42bcbf568eddbfb259ce56728788c4563ea0488c9e7d2b1c4095f6d2`;
the index remained empty. This adoption record is the only new project document.

Installed and configured does not mean end-to-end operationally qualified:
native roles are available in this host, but no child or AIDD mission was executed.
Telemetry hook configuration was preserved, without inspecting private ledgers or
proving collection/attribution. Source KIT-01C independent verdicts are reused;
installation checks here are direct self-checks, not new independent controls.

## Minimal activation for KIT-02B

1. Explicitly reference this record in the next mission. Run the installed-copy
   `validate` command above; a changed-file conflict requires stopping for review.
2. Reuse the existing B2.4 mission contract and evidence. Read only documents or
   sections needed for the newly authorized outcome. Reuse already-loaded context
   only when matching content/fingerprints establish currency; do not bulk-load
   the kit, source repository or historical evidence, or relaunch general planning.
3. Use `.aee/kit/templates/missions/native.md` only to fill missing contract fields:
   outcome, inputs, authority, acceptance, candidate, budget and stopping rules.
   Apply Frame / Deliver / Check through available AIDD skills on demand, reading
   the selected skill's actual instructions. Existing project gates remain binding.
4. Execute in Codex with the owner's unchanged model/effort. Delegate through the
   existing native AIDD roles only when explicitly authorized and justified.
   Independent controls inspect the same frozen candidate without peer reports.
   No profile import, global configuration or programmatic runner is needed.
5. Keep existing telemetry as the sole collection mechanism. Do not invoke AEE
   telemetry declaration/reporting, RTK or Context Mode without separate authority.
   Preserve unknown measurements; an empty report does not mean zero consumption.

This procedure grants no B2.4 development, remote, financial or Git-write authority.
Stop KIT-02A at adoption; final human validation remains with the owner.
