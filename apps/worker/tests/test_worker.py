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


def test_job_interrupted_mid_way_resumes(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    config = load_config({"CONCOURSE_DATA_DIR": str(tmp_path), "CONCOURSE_SCHEMAS_DIR": str(SCHEMAS)})
    store = Store(config.db_path)
    calls = {"n": 0}
    real_validate = validate

    def flaky_validate(schemas_dir: Path, name: str, data: object) -> None:
        calls["n"] += 1
        if calls["n"] == 2:
            raise RuntimeError("power cut mid-job")
        real_validate(schemas_dir, name, data)

    monkeypatch.setattr(validate_seed, "validate", flaky_validate)
    with pytest.raises(RuntimeError, match="power cut"):
        validate_seed.run(config, store, "r-interrupt")
    store.finish("r-interrupt", ok=False, error="power cut mid-job")

    monkeypatch.setattr(validate_seed, "validate", real_validate)
    validate_seed.run(config, store, "r-interrupt")
    store.finish("r-interrupt", ok=True)
    assert store.status("r-interrupt") == "succeeded"
    # First pass validated origin 0, failed on origin 1 → checkpoint done=1; resume finishes 1 and 2.
    row = store.db.execute("select checkpoint from runs where run_id=?", ("r-interrupt",)).fetchone()
    assert row is not None
    assert row[0] == '{"done": 3}'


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
