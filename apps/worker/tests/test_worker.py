from pathlib import Path

import pytest

from concourse_worker.config import load_config
from concourse_worker.contracts import ContractError, validate
from concourse_worker.jobs import validate_seed
from concourse_worker.store import RunAlreadySucceeded, Store

SCHEMAS = Path(__file__).resolve().parents[3] / "packages/contracts/schemas"


def test_seed_job_succeeds_and_is_idempotent(tmp_path: Path) -> None:
    config = load_config({"CONCOURSE_DATA_DIR": str(tmp_path), "CONCOURSE_SCHEMAS_DIR": str(SCHEMAS)})
    store = Store(config.db_path)
    validate_seed.run(config, store, "r1")
    store.finish("r1", ok=True)
    assert store.status("r1") == "succeeded"
    with pytest.raises(RunAlreadySucceeded):
        validate_seed.run(config, store, "r1")


def test_failed_run_resumes_from_checkpoint(tmp_path: Path) -> None:
    store = Store(tmp_path / "w.sqlite3")
    store.start("r2", "validate_seed")
    store.checkpoint("r2", {"done": 2})
    store.finish("r2", ok=False, error="power cut")
    assert store.start("r2", "validate_seed") == {"done": 2}


def test_contract_violation_names_the_field() -> None:
    with pytest.raises(ContractError, match="iata"):
        validate(SCHEMAS, "Origin", {"iata": "stl", "city": "x", "timeZone": "y", "enabled": True})


def test_manifest_contract_requires_three_trips() -> None:
    with pytest.raises(ContractError):
        validate(
            SCHEMAS,
            "DailyManifest",
            {
                "origin": "STL",
                "localDate": "2026-12-10",
                "version": 1,
                "publishedAt": "2026-12-10T10:00:00Z",
                "runId": "r",
                "trips": [],
            },
        )
