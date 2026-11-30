# V2.0.1 local evidence

30 November 2026. Local-only development on the authorized maintenance branch,
from `v2.0.0` (`c7cf0c5`). New worktree opened with `code -n` (exit 0). Existing
locked Node dependencies and Python 3.14 environment are reused through local
links excluded from commits; no dependency installation or shared dependency mutation occurred.

## Lot A

- `tests/catalogue.incremental.test.mjs`: **9 passed** on SQLite in memory using
  migrations 0001/0002 as schema fixtures. Populated catalogue preservation,
  identical replay, mutable-metadata replay, metadata-only registration, four
  collision/conflict cases, corrupt receipt and failed-receipt rollback covered.
  No D1 binding, local D1 file, workerd or remote service used.
- `tests/catalogue.cli.test.mjs`: **3 passed** through the actual offline CLI:
  private guarded generation, no unguarded incremental batch, overwrite refusal,
  wrong-root refusal, metadata-only generation and sanitized CLI failures. Private synthetic operation directories removed.
- `tests/instrument-registration-buy.test.ts`: **1 passed**: Memory instrument
  registration/discovery, V2 real proposal, refusal before separate approval,
  independent approval, confirmation, original replay, exact cash/quantity/PRU and
  unchanged empty opening; no quotation dependency or financial-rule change.
- Affected legacy preparation regression: **2 passed, 2 D1 cases excluded** using
  `-t 'reuses the service|rejects invalid ISINs'`. Existing native-D1 tests were
  deliberately not run under the owner's no-D1-write constraint.
- `npm run typecheck`: exit 0. No full application suite or deployment build rerun.

Commands run from this worktree:

```sh
node node_modules/vitest/vitest.mjs run tests/catalogue.incremental.test.mjs tests/instrument-registration-buy.test.ts
node node_modules/vitest/vitest.mjs run tests/catalogue.cli.test.mjs
node node_modules/vitest/vitest.mjs run tests/catalogue.preparation.test.ts -t 'reuses the service|rejects invalid ISINs'
npm run typecheck
```

The incremental test was rerun after adding metadata-only preparation (9 cases).
The CLI was rerun after its preparation changes. Source checks use installed
Wrangler help only; no account/credential/remote administrative command was run.

## Reused evidence and limits

[V2 production](../../../releases/v2.0.0-production-validation.md) and
[V2.0E RETEX](../2026_11_24_collector-finalization/retex.md) remain historical proofs.
OWASP B/C/D results are reused as described in the accepted study; no OWASP file,
wrapper, permission or catalogue is changed. The public MCP catalogue stays 15/26;
no new hosted enumeration or LLM security guarantee is claimed.

SQLite's transaction test is not D1 qualification. The native-D1 guarded import,
real private metadata/configuration, production headroom, hosted timing and actual
purchase journey remain unperformed and require separate authority. Preparation
and local commits do not authorize import, deployment, secret changes or a financial
operation. No real holdings, amounts, keys, credentials or private config paths
are included in these artifacts.

## Lot B

- New `collector/tests/test_capacity.py`: **10 passed**, external sockets denied by
  the existing conftest. Actual normalization/delivery/private journal and replay at
  20/21/24; oversize counts 25/50 refused before transport; duplicate identities and
  symbols refused; 21-title synthetic CLI counters; virtual-clock timeout comparison.
  Synthetic request/response/journal byte measurements are in [capacity](capacity.md).
- New `tests/collector-capacity.test.ts`: **3 passed** through the existing REST
  adapter and Memory services at 21/24/50; exact replay, unauthorized provider and
  duplicates refused. The existing active Worker configuration accepts split groups
  of 20; an oversized single group is rejected. A fake binding throws if any D1
  access is attempted. Backend 50 acceptance is not active Python 50 qualification.
- Affected Python mapping/HTTP/runner regressions: **67 passed, 2 deselected**.
  The acquired native process deadline and installed-provider API checks were not
  rerun; no provider API request or D1 operation was performed. Existing loopback
  HTTP tests are synthetic and do not contact Access/Yahoo.
- TypeScript initially detected an unknown JSON result in the new test. Its local
  DTO typing was corrected; `npm run typecheck` then passed. No dependency change.

Commands:

```sh
PYTHONPATH=collector PYTHONDONTWRITEBYTECODE=1 PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 collector/.venv/bin/python -m pytest collector/tests/test_capacity.py -o addopts='' -s -q
node node_modules/vitest/vitest.mjs run tests/collector-capacity.test.ts
PYTHONPATH=collector PYTHONDONTWRITEBYTECODE=1 PYTEST_DISABLE_PLUGIN_AUTOLOAD=1 collector/.venv/bin/python -m pytest collector/tests/test_model.py collector/tests/test_http.py collector/tests/test_runner.py -o addopts='' -q -k 'not installed_yfinance_imports and not provider_has_real_process_deadline'
npm run typecheck
```

New maximum 24 is a technical/planning ceiling, not a guarantee of all-timeout
completion or 12-month storage. 21's actual admission is unresolved until current
whole-database bytes and non-modelled growth are known. No arbitrary operational
20 ceiling or production 50 claim replaces that qualification. Native D1, hosted
CPU/metering, actual additional-title coverage and Linux execution of these new
cases remain unperformed. No full V2 or OWASP campaign was repeated.

Final scoped source/document review: local links, whitespace, publication markers
and no known real secret/private-path markers checked. New tests contain only
identified synthetic instruments, identities, credentials and financial values.
Public issuer metadata in the administration procedure is separated from fixtures
and any owner's holdings. All generated operation artifacts remain private and
outside the commit candidates. The initial main worktree remains clean.

## Local completion

A commit: `f39d49e`. B commit: `c752e52`. **26 distinct new cases + 69 affected
regressions = 95 passing cases**, with the native D1 preparation cases excluded
and the two acquired Python runtime/dependency cases deselected as recorded above.
No full suite was rerun for commit publication. TypeScript compilation, scoped
links, staged whitespace and source review passed. Final documentation changes
only record that local state; they are not production acceptance.

Temporary dependency links used for validation were removed without deleting or
changing their original environments. The worktree can be equipped again under
the project's dependency policy; no dependency or private runtime state is committed.

## Final native qualification — 30 November 2026

Later owner authorization supersedes the initial no-local-D1 boundary for this
isolated qualification only. **9/9 new native D1 cases passed in 32.06 seconds**
through official Wrangler local SQL-file imports and independent persisted readback.
Full method, synthetic isolation, preservation/conflict/late-failure comparisons and
limits are in [native-d1.md](native-d1.md). No application source fix was needed.
The previous 26 new cases and 69 regressions, TypeScript compilation and V2/OWASP
results are reused; none was rerun for this qualification or branch publication.

The installed Wrangler executeLocally source and export/time-travel-info help were
read to check preparation templates. Help is not a remote administrative operation.
No account query, real backup, D1 remote write, provider fetch, secret/config update,
financial proposal or transaction was executed. New native fixtures include only
identified synthetic catalogue/opening data. The acquisition of this evidence
closes the native-local gate left open in the historical sections above.

Final documentation includes an identity-only bioMérieux template with public
reference metadata and placeholders; it includes no real UUID, key, broker amount,
quantity, date or private input. Collection remains unchanged and independent.
[English draft release notes](../../../releases/v2.0.1.md) and the
[delivery/backup/rollback decision](delivery.md) are prepared for scoped publication.

Pre-publication confidentiality review covered all 22 branch candidate files:
regular-file/path scope, scoped secret/private-environment markers, synthetic fixture
identity and local documentation links passed. All disposable native D1 directories
and the temporary dependency link were removed. No private artifact is a candidate.

## Subsequent authorized production delivery — 30 November 2026

The owner subsequently authorized and accepted fresh independent backup custody;
identity-only administrative import and exact preservation readback completed.
No Worker deployment, purchase or added-instrument collection occurred. This
supersedes earlier pending production statements while retaining their historical
limits. See [production evidence](../../../releases/v2.0.1-production-validation.md).
Source main integration/tag/release are explicitly owner-authorized for this
closure; the earlier no-merge/no-publication boundaries described prior phases.
