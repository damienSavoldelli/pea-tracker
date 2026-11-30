"""Capacity seams using synthetic providers, private journals and an in-memory transport."""
from datetime import datetime, timezone
import inspect
import json

import pytest

from pea_collector.capacity import MAX_INSTRUMENTS
from pea_collector.__main__ import SyntheticProvider, main
from pea_collector.http import IngestionClient, StaticToken
from pea_collector.model import CollectorError, ProviderError, parse_mappings
from pea_collector.provider import YFinanceProvider
from pea_collector.runner import collect, run


def mapping_rows(count):
    return [{"instrument_id": f"00000000-0000-4000-8000-{index:012d}",
             "symbol": f"SYNTHETIC{index:03d}".ljust(61, "X") + ".PA", "currency": "EUR",
             "price_unit": "currency_unit", "reported_currency": "EUR", "exchange": "PAR",
             "timezone": "Europe/Paris", "quote_type": "EQUITY"} for index in range(count)]


@pytest.mark.parametrize("count", [20, 21, MAX_INSTRUMENTS])
def test_full_cycle_and_replay_preserve_all_observations_and_bounded_payloads(count, tmp_path):
    mappings = parse_mappings(mapping_rows(count))

    class Provider(SyntheticProvider):
        calls = 0

        def fetch(self, symbol):
            self.calls += 1
            return {**super().fetch(symbol), "regularMarketPrice": "999999999999999999.999999999999"}

    class Transport:
        calls = []
        response_bytes = 0

        def post(self, url, body, headers):
            self.calls.append((body, dict(headers)))
            observations = json.loads(body)["observations"]
            records = [{**row, "id": mappings[index].instrument_id, "recorded_at": row["fetched_at"],
                        "source_price": row["price"], "value_origin": "provider_declared"}
                       for index, row in enumerate(observations)]
            response = json.dumps({"accepted": len(records), "data": records}).encode()
            self.response_bytes = len(response)
            return 201, response

    provider, transport = Provider(mappings), Transport()
    client = IngestionClient("https://synthetic-ingestion.invalid", StaticToken("synthetic-token"), transport=transport)
    options = {"clock": lambda: datetime(2026, 11, 30, 12, tzinfo=timezone.utc)}
    first = run(mappings, provider, client, tmp_path / "journal", "synthetic-capacity", **options)
    second = run(mappings, provider, client, tmp_path / "journal", "synthetic-capacity", **options)
    assert first == second and first["observations"] == count and first["unavailable"] == 0
    assert provider.calls == count and transport.calls[0] == transport.calls[1]
    assert len(transport.calls[0][0]) < 128 * 1024 and transport.response_bytes < 65536
    journal = next((tmp_path / "journal").glob("*.json"))
    assert journal.stat().st_size < 131072
    print(json.dumps({"synthetic_capacity": count, "request_bytes": len(transport.calls[0][0]),
                      "response_bytes": transport.response_bytes, "journal_bytes": journal.stat().st_size}))


@pytest.mark.parametrize("count", [25, 50])
def test_mapping_and_delivery_reject_over_ceiling_before_transport(count):
    with pytest.raises(CollectorError, match="invalid_mapping"):
        parse_mappings(mapping_rows(count))

    class Tokens:
        def headers(self):
            pytest.fail("Over-capacity delivery must stop before credentials or transport")

    client = IngestionClient("https://synthetic-ingestion.invalid", Tokens())
    with pytest.raises(CollectorError, match="invalid_batch"):
        client.deliver(b"{}", "synthetic-key", count)


def test_new_capacity_retains_duplicate_identity_and_symbol_refusals():
    rows = mapping_rows(21)
    rows[-1]["instrument_id"] = rows[0]["instrument_id"]
    with pytest.raises(CollectorError, match="duplicate_mapping"):
        parse_mappings(rows)
    rows = mapping_rows(21); rows[-1]["symbol"] = rows[0]["symbol"]
    with pytest.raises(CollectorError, match="duplicate_mapping"):
        parse_mappings(rows)


def test_cli_collects_21_synthetic_instruments_and_emits_counters_only(tmp_path, capsys):
    path = tmp_path / "synthetic-mapping.json"; path.write_text(json.dumps(mapping_rows(21)))
    assert main(["--mapping", str(path), "--state", str(tmp_path / "state"), "--cycle-id", "synthetic-21"], {}) == 0
    assert json.loads(capsys.readouterr().out) == {"event": "cycle_complete", "observations": 21,
                                                "unavailable": 0, "delivered": False}


@pytest.mark.parametrize("count", [21, MAX_INSTRUMENTS, 50])
def test_retry_duration_projection_uses_default_deadline_without_waiting_or_network(count):
    # A source-level planning projection, not a measured live workflow duration.
    timeout = inspect.signature(YFinanceProvider).parameters["timeout"].default
    elapsed, calls = 0, 0

    class Timeouts:
        def fetch(self, symbol):
            nonlocal elapsed, calls
            calls += 1; elapsed += timeout + 4  # two cleanup joins reserved per attempt
            raise ProviderError("provider_unavailable")

    def sleep(seconds):
        nonlocal elapsed
        elapsed += seconds

    # 50 is a comparison hypothesis and bypasses only the parser in this isolated model.
    rows = mapping_rows(count)
    from pea_collector.model import InstrumentMapping
    observations = collect([InstrumentMapping.parse(row) for row in rows], Timeouts(), sleep=sleep)
    assert calls == count * 2 and len(observations["observations"]) == count
    projected = elapsed + 180 + 36 + 10  # setup/scheduling + delivery + optional heartbeat reserves
    assert projected == count * 39 + 226
    assert (projected <= 1200) == (count <= MAX_INSTRUMENTS)
