from __future__ import annotations

from pathlib import Path

import pytest

from concourse_worker.cli import main
from concourse_worker.config import load_config
from concourse_worker.guards import ConcurrencyGuard, CostCapExceeded, CostGuard, HostRateLimiter
from concourse_worker.store import Store


def test_cost_cap_blocks_overspend(tmp_path: Path) -> None:
    store = Store(tmp_path / "w.sqlite3")
    guard = CostGuard(store, daily_cap_usd=1.0)
    guard.charge(0.6, note="llm")
    assert guard.remaining() == pytest.approx(0.4)
    with pytest.raises(CostCapExceeded, match="daily cost cap"):
        guard.charge(0.5, note="llm-2")
    assert store.spend_today_usd() == pytest.approx(0.6)


def test_cost_cap_exceeded_exits_nonzero(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    schemas = Path(__file__).resolve().parents[3] / "packages/contracts/schemas"
    monkeypatch.setenv("CONCOURSE_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("CONCOURSE_SCHEMAS_DIR", str(schemas))
    monkeypatch.setenv("CONCOURSE_DAILY_COST_CAP_USD", "0.10")

    def blow_cap(config: object, store: Store, run_id: str) -> None:
        store.start(run_id, "validate_seed")
        CostGuard(store, daily_cap_usd=0.10).charge(1.0, note="too much")

    monkeypatch.setitem(__import__("concourse_worker.cli", fromlist=["JOBS"]).JOBS, "validate_seed", blow_cap)
    assert main(["run", "validate_seed", "--run-id", "cap-1"]) == 1
    store = Store(tmp_path / "worker.sqlite3")
    assert store.status("cap-1") == "failed"


def test_concurrency_guard_limits_slots() -> None:
    guard = ConcurrencyGuard(1)
    with guard.slot():
        acquired = guard._sem.acquire(blocking=False)
        assert acquired is False
    assert guard._sem.acquire(blocking=False) is True
    guard._sem.release()


def test_host_rate_limiter_waits_when_exhausted() -> None:
    clock = {"t": 0.0}
    sleeps: list[float] = []

    def now() -> float:
        return clock["t"]

    def sleep(seconds: float) -> None:
        sleeps.append(seconds)
        clock["t"] += seconds

    limiter = HostRateLimiter(2, clock=now, sleeper=sleep)
    limiter.wait("example.com")
    limiter.wait("example.com")
    limiter.wait("example.com")
    assert sleeps == [60.0]


def test_load_config_reads_guard_settings(tmp_path: Path) -> None:
    cfg = load_config(
        {
            "CONCOURSE_DATA_DIR": str(tmp_path),
            "CONCOURSE_SOURCE_HOSTS": "Example.COM, docs.example.org",
            "CONCOURSE_MAX_CONCURRENCY": "3",
            "CONCOURSE_PER_HOST_RATE_PER_MINUTE": "12",
            "CONCOURSE_ARCHIVE_RETENTION_DAYS": "14",
        }
    )
    assert cfg.source_hosts == frozenset({"example.com", "docs.example.org"})
    assert cfg.max_concurrency == 3
    assert cfg.per_host_rate_per_minute == 12
    assert cfg.archive_retention_days == 14
