---
status: implemented
---

# V2.0.1 instrument registration

Owner-authorized maintenance, 30 November 2026. Base: `v2.0.0`, commit
`c7cf0c53a1088431d0a5b43da29b3480f5f21806`. Branch:
`fix/v2.0.1-instrument-registration`; dedicated sibling worktree.
The inline owner request and accepted investigation define the plan.

## A — Incremental administration: done

- Reuse InstrumentService, domain validation and the captured D1 repository batch.
- Prepare guarded additive imports for populated catalogues; preserve original
  rows/outcomes and reject changed-key intent, identity collisions and corrupt receipts.
- Permit instrument registration without a supplier mapping or a first quotation.
- Preserve separate administrative/financial permissions and the MCP catalogue.
- Verify a newly registered synthetic instrument through the existing V2 real
  prepare/browser-approve/confirm/replay journey and exact cost projection.
- Document the supervised procedure in [administration](administration.md).

## B — Bounded collector capacity: done (technical scope; activation gated)

Compare 21 immediate instruments with the 50-instrument hypothesis. Reuse V2.0E
measurements, retain 30-minute cadence and groups of at most 20 authorization IDs.
Retain a 24-instrument technical ceiling derived from the current runtime envelope,
with 21 accepted and a separate storage/provider admission gate. 50 is not admitted.
See the [capacity decision](capacity.md). No dynamic discovery, session optimization,
new provider, purge or hybrid storage implementation. The owner identifies
`06_VEILLE_ARCHITECTURE_AI_ENGINEERING.md` as the V2.2 hybrid-storage direction:
rolling intraday, long-lived daily closes and on-demand OHLCV. It was not located
in the inspected worktrees; that direction is owner-supplied, not a loaded source.

## Initial validation and delivery scope (historical)

Only new tests and affected regressions; no D1 writes, even for tests. SQLite
in-memory checks are explicitly not native D1 qualification. No remote admin,
provider campaign, real transaction, deployment, secret change, push or main merge.
[Delivery and reintegration](delivery.md) separate A from conditional B.
Local commits are authorized. [Evidence](evidence.md) records actual checks;
production delivery and V2.1 reintegration require separate authorization.

## Initial local completion (before final qualification)

A: `f39d49e`; B: `c752e52`. Both technical lots are implemented locally and
committed independently. 26 new cases and 69 affected regression cases passed;
TypeScript compilation passed. Operational admission and native D1 qualification
are explicitly outside this completed local phase and remain unperformed.
No production readiness, financial acceptance or capacity measurement is inferred.

## Final qualification — done

The owner subsequently authorized native isolated D1 writes, final local commit and
maintenance-branch push. [Nine new native cases](native-d1.md) passed without source
correction or rerunning the 95 acquired checks. The local-native gate is closed;
remote administrative/financial operations and collection admission remain separate.
[English V2.0.1 release notes](../../../releases/v2.0.1.md) are prepared, not a
published release. [Delivery](delivery.md) defines the backup and rollback scopes.

## Subsequent authorized production delivery — 30 November 2026

The owner subsequently authorized and accepted fresh independent backup custody;
identity-only administrative import and exact preservation readback completed.
No Worker deployment, purchase or added-instrument collection occurred. This
supersedes earlier pending production statements while retaining their historical
limits. See [production evidence](../../../releases/v2.0.1-production-validation.md).
Source main integration/tag/release are explicitly owner-authorized for this
closure; the earlier no-merge/no-publication boundaries described prior phases.
