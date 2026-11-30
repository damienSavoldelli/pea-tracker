# V2.0.1 final native D1 qualification

30 November 2026. Owner explicitly authorized isolated native local D1 validation,
final documentation, local commit and maintenance-branch push. D1 remote writes,
main merge, deployment, secret changes and real financial operations remain forbidden.

## Result

**PASS — nine new native cases, one file, 32.06 seconds** on the installed
Node.js 22.14.0 / Wrangler 4.158.0 toolchain. The existing 26 new cases and 69
regressions were reused without execution. No application source correction was
needed. This is native workerd/Miniflare D1, not the earlier SQLite simulation.

```sh
WRANGLER_SEND_METRICS=false node node_modules/vitest/vitest.mjs run tests/catalogue.incremental.d1.test.mjs
```

The fixture asserts an ID-free configuration, remote:false, no environment files,
remoteBindings:false and test-owned persistence. Official Wrangler applies the
existing migrations 0001–0009 only to each empty disposable LOCAL database. No
production migration or actual snapshot is used. Node dependencies were temporarily
reused from the existing installation; no installation or dependency upgrade.

The actual import goes through the installed official CLI with fixed local args:

```sh
node node_modules/wrangler/bin/wrangler.js d1 execute pea-tracker-instruments-local --config tests/fixtures/wrangler.d1-local.jsonc --env= --local --persist-to <OWNED_TEST_STATE> --file <SYNTHETIC_SQL> --json
```

It is neither db.exec nor a manually added BEGIN/COMMIT wrapper. The installed
Wrangler executeLocally implementation splits the file and executes db.batch.
The runtime is disposed before each CLI import and reopened against the same
owned persistence for independent readback/replay. All tests dispose workerd and
remove their generated SQL, SQLite state and local logs. No credential file was
read or parsed manually; no administrative remote command was run.

## Cases and comparisons

| New case | Observed result |
| --- | --- |
| Add identity without mapping into populated D1 | Exactly one new instrument and original create receipt; no quote/grant requirement |
| Preserve existing catalogue and receipts | Every pre-existing instrument/outcome row preserved, including exact JSON text |
| Preserve historical/non-catalogue data | Populated synthetic opening revision, position and opening receipt unchanged; all other application/migration table rows unchanged |
| Preserve schema/integrity | Schema objects identical; foreign_key_check empty |
| Replay after runtime restarts | Entire post-import snapshot unchanged; original receipt parses to the created record |
| Changed input under same key | Import fails; full pre-attempt snapshot unchanged |
| Changed UUID under same key | Import fails; full snapshot unchanged |
| Duplicate ISIN under a new key | Import fails; full snapshot unchanged |
| Duplicate UUID under a new key | Import fails; full snapshot unchanged |
| Mutable name/active/version changed before replay | Current metadata and immutable original receipt preserved |
| Inconsistent stored receipt | Deliberately corrupted disposable fixture rejected before mutation |
| Receipt insertion failure | Native import rolls back the preceding instrument insert |
| Failure after both inserts | Whole SQL-file import rolled back; no orphan row/receipt |

Rows in the table are assertions grouped into **nine test cases**: one preservation
journey, four conflict variants, one mutable replay, one corrupt receipt, one
receipt failure and one final failure. Corruption/failure triggers exist only in
synthetic disposable databases; no production guard was removed or altered.
Snapshots compare complete application rows and schema, not just counts or the
CLI execution summary. The guarded SQL preserves apostrophes and Unicode names.

## Limits and decision

**GO for the administrative procedure's native local qualification.** The previous
native-D1 gate is closed. Source branch publication may proceed after scoped
confidentiality/staged review. Production referencing still requires target checks,
a fresh verified encrypted backup, private input review, explicit remote-import
approval and exact readback. The existing financial Worker needs no deployment.

No remote D1 execution, actual backup/restore, production registration, purchase,
new quotation, hosted latency/CPU/metering, current storage measurement or Linux
execution is claimed. Native local transaction failure is not proof of provider
power-loss durability or actual remote recovery. Existing V2 recovery evidence is
reused; a fresh production recovery generation is still an operational prerequisite.

Collector ceiling 24 remains locally validated. Admission above 20 is conditional;
the whole-database size/other-growth inputs for 21 are still unknown. No hybrid
storage, purge, paid plan or OWASP change is included.
