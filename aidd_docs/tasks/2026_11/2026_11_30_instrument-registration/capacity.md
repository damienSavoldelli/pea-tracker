# Collector capacity decision — 30 November 2026

## Decision

Technical ceiling: **24**, shared by mapping validation and HTTP delivery.
Immediate need: **21**, technically accepted. **50 remains a rejected hypothesis
for the present sequential collector/workflow**, not an acquired production capacity.
No active mapping, grant, schedule, secret, provider or Worker configuration changed.
The number of registered instruments is independent of the collection ceiling.

The owner selected a bounded technical change with live admission conditional on
storage qualification. No hard operational ceiling of 20 is imposed by this patch.
21 may be admitted once its actual headroom, provider identity/rights and execution
budget are established. Registering an instrument and recording its approved real
purchase do not depend on that admission or its first quotation.

## Runtime envelope, not a measured SLA

Current live composition: sequential Yahoo retrieval, default 15-second parent
poll deadline, at most two provider_unavailable attempts and one 1-second retry
pause per instrument. Rate limiting and invalid metadata are not retried for that
instrument. No extra campaign-wide rate-limit stop is claimed. Each attempt has
up to two 2-second process cleanup joins. Process start, scheduling, native cleanup
and dependency setup are not hard real-time bounded by these numbers.

Planning envelope per instrument: `2 × (15 + 4) + 1 = 39 seconds`.
Reserve 180 seconds for job setup/remaining overhead, 36 for three HTTP attempts
at the default 10-second socket timeout plus conservative retry sleeps, and 10
for the optional heartbeat. Those reserves are explicit engineering assumptions,
not production measurements. The active live job timeout remains 1,200 seconds:

| Instruments | Projected seconds | Time | Result under this envelope |
| --- | ---: | --- | --- |
| 20 | 1,006 | 16m46s | Within envelope |
| 21 | 1,045 | 17m25s | Within envelope |
| 24 | 1,162 | 19m22s | Largest integer with the reserves |
| 25 | 1,201 | 20m01s | Exceeds envelope |
| 50 | 2,176 | 36m16s | Exceeds job timeout and 30-minute interval |

Thus `floor((1200 - 226) / 39) = 24`; this is not a round-number quota or a
one-instrument extension. At 30 minutes the 20-minute job timeout also leaves
10 minutes between ideal slots. GitHub queue delays, pending-run replacement and
setup overruns remain separate failure risks. Keep cancel-in-progress=false and
the existing missing-cycle monitor; a longer queue is not hidden by increasing
freshness thresholds. Changing the provider timeout or workflow requires reviewing
this envelope. No runtime/performance guarantee follows from synthetic clock tests.

[V2.0E](../2026_11_24_collector-finalization/retex.md) measured only 12 get_info
calls / 52 HTTP attempts across three symbols and two policies. Individual-call
median 1.011s, range 0.887–3.013s; these observations do not qualify 24 or 50 live
titles. Its 18m25s campaign duration includes deliberate round spacing and is not
one collector cycle. Shared-session optimization remains inactive. Yahoo offers
no established contractual request allowance here; yfinance documents unofficial,
personal-use access. Neither request-count extrapolation nor success of one title
proves catalogue-wide rights, continuity or absence of rate limiting.

## Batches and permissions

Backend ingestion accepts 50 observations and prefetches at most 50 distinct
instruments. It executes one prefetched instrument query and one repository batch
(three SQL statements); D1 counts a batch as one query against its invocation
limit. No schema, query algorithm or Worker permission is changed. Actual CPU,
rows read/written and complete portfolio-read invocation budgets remain to qualify
before larger live admission; synthetic Memory results are not Cloudflare metering.

Keep authorization groups of at most 20 IDs: 21 uses 20+1, 24 uses 20+4. The
existing schema accepts disjoint same-provider groups and rejects duplicate pairs.
There are no wildcard grants and no inferred authorization from catalogue membership.
The full new mapping and all old entries must be reviewed together. A mapping change
must not be replayed under an old cycle ID/journal; existing strict refusal remains.

New synthetic measurements use maximum-length 64-character symbols, large supported
prices, actual normalization, original private journal/replay and the delivery client:

| Instruments | Request bytes | Response bytes | Journal bytes |
| --- | ---: | ---: | ---: |
| 20 | 13,098 | 17,266 | 13,275 |
| 21 | 13,752 | 18,128 | 13,929 |
| 24 | 15,714 | 20,714 | 15,891 |

Limits retained: mapping JSON 32,768 bytes; request 131,072; response 65,536;
journal read 131,072. These are measured synthetic shapes, not universal bounds
for every possible response. Oversize data still fails closed. Backend Memory/REST
also accepted 21/24/50 with split grants and exact replay. The active Python parser
and delivery reject 25 and 50 before credentials/transport.

## Storage: exact arithmetic on acquired synthetic measurements

The existing native D1 V2.0E measurement was **1,576,960 growth bytes for 20
instruments over 26 cycles**, including observations, JSON duplication, immutable
batch receipts and indexes. No new D1 sizing test or production query was run.
Linear model: `78,848 × N × weekday collection days` bytes. The per-instrument
factor allocates shared receipt/index overhead linearly; it is a projection, not
a measured marginal slope, upper bound or measurement of a 21-title database.

The exact calendar interval `[2026-11-30, 2027-11-30)` contains **261 weekdays**;
current collection runs on weekdays even when a market is closed. It produces
6,786 scheduled cycles, excluding manual recovery/retries. The historical model
of 22 weekdays/month gives a more conservative **264 days / 6,864 cycles**.

| Instruments | Observations/day | 261-day observation rows | Projected growth, 261 days | Projected growth, 264 days |
| --- | ---: | ---: | ---: | ---: |
| 20 | 520 | 135,720 | 411,586,560 B | 416,317,440 B |
| 21 | 546 | 142,506 | 432,165,888 B | 437,133,312 B |
| 24 | 624 | 162,864 | 493,903,872 B | 499,580,928 B |
| 50 | 1,300 | 339,300 | 1,028,966,400 B | 1,040,793,600 B |

Use a conservative **500,000,000-byte** database planning limit for the documented
500 MB Free limit, without relying on a larger binary interpretation. Reserve
**50,000,000 bytes (10%)** untouched as an explicit initial safety margin. This
margin is a planning choice to be reviewed, not an acquired guarantee against
larger real payloads or fragmentation.

For 21 instruments over the exact 12-month interval:

`S_current + G_other + 432,165,888 + 50,000,000 <= 500,000,000`

Therefore **S_current + G_other must be <= 17,834,112 bytes**. Under the more
conservative 264-day model it must be **<= 12,866,688 bytes**. `S_current` means
the WHOLE current database, including already retained quotes, existing receipts,
financial journals, approvals, openings, instruments, registry, schema/index pages
and unused allocated space. `G_other` is all additional non-modelled growth over
12 months: financial/admin records, manual/provider-recovery observations, changing
record sizes and fragmentation. The new catalogue row/receipt belongs here. Do
not subtract current quotations: this maintenance deletes nothing and implements
no rolling retention. Do not count existing or future batch receipts twice: new
ordinary quote receipts/indexes are already in the measured growth factor.

The actual values of S_current and G_other are **unknown here**. Consequently
17.83 MB / 12.87 MB are exact projected **budgets for other/current data**, NOT
measured free capacity. A later authorized read-only size/usage qualification and
an explicit other-growth allowance must fill them in. No claim that 21 fits or
fails actual production is supported until then. The same 10% reserve leaves
negative other-data budgets at 24 and 50: their technical support is not admission
for 12 months under the present Free/permanent-intraday storage model.

## Daily usage, Actions and cost

21 titles: 546 ordinary observation inserts plus 26 batch receipts per weekday;
24: 624+26; 50: 1,300+26. Provider retries may increase supplier HTTP traffic but
not ordinary observation count. Indexes, identity checks, triggers, rereads and
receipt storage add work: these logical inserts are NOT billed rows. Query meta
and account-wide usage have not been inspected. Daily quotas alone do not solve
cumulative storage or prove a zero-cost account.

Public D1 Free limits checked 30 November: 5 million rows read/day, 100,000 rows
written/day, 500 MB/database, 5 GB/account. Index maintenance contributes billed
writes. Workers Free publishes 100,000 requests/day and 10ms CPU/invocation; the
account plan, remaining usage and actual ingestion CPU were not reverified.
26 ordinary ingestion requests/day do not qualify the whole application's budget.

The configured workflows use standard ubuntu-latest in a public repository;
GitHub documents those runners as free. No new job/cadence/artifact was introduced.
V2.0E's eight observed 35–54s workflow durations extrapolated to about 334–515
elapsed minutes/month at 30 minutes/20 titles, excluding monitoring/queuing and
not establishing billing or a linear runtime slope at 24/50. Actual account and
execution constraints still govern activation. No paid plan or quota increase
has been enabled or requested.

## Activation gates and future architecture

For 21: qualify public/provider identity and rights, exact private complete mapping,
20+1 grants, database headroom using the inequality above, other growth and safety
margin, actual supported-plan CPU/query/row usage, and ordinary cycle duration.
Only then, with separate approval, deliver the collector change, update the private
mapping/grants and observe the ordinary 30-minute cycle. Do not manufacture a new
supplier campaign, reset a replay journal or create a fictitious financial operation.
Any failure leaves explicit unavailable/partial valuation; it does not block the
independent catalogue registration and real financial approval circuit.

The owner describes V2.2 hybrid storage in `06_VEILLE_ARCHITECTURE_AI_ENGINEERING.md`:
rolling intraday, long-lived daily closes and on-demand OHLCV. That document was
not found in the inspected local worktrees/Documents filename search; its contents
were not claimed loaded. The supplied direction is retained as future scope only.
No purge, close conversion, archive, OHLCV, storage migration or paid subscription
is implemented here. 50 needs a fresh runtime/storage decision with that future
architecture; it is not silently admitted by this maintenance.

## Sources and evidence

- [V2.0E sizing and timing](../2026_11_24_collector-finalization/phase-3.md)
- [V2.0E bounded live sample and limitations](../2026_11_24_collector-finalization/retex.md)
- [Cloudflare D1 limits](https://developers.cloudflare.com/d1/platform/limits/)
- [D1 pricing and billed-index writes](https://developers.cloudflare.com/d1/platform/pricing/)
- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
- [yfinance disclaimer](https://github.com/ranaroussi/yfinance)
- [New local test evidence](evidence.md)
