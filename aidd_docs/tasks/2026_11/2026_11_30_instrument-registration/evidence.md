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
  private guarded generation, no unguarded incremental batch, overwrite refusal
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
