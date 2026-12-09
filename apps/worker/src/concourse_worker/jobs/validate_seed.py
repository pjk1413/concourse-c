"""Hello-world job for the harness: validates the local origin seed against the shared Origin contract,
checkpointing per item so an interrupted run resumes where it stopped. Real jobs (research, selection,
publication) follow this shape: specs 011, 020, 012."""

from __future__ import annotations

from ..config import Config
from ..contracts import validate
from ..log import log
from ..store import Store

SEED_ORIGINS = [
    {"iata": "STL", "city": "St. Louis", "timeZone": "America/Chicago", "enabled": True},
    {"iata": "MCI", "city": "Kansas City", "timeZone": "America/Chicago", "enabled": True},
    {"iata": "ORD", "city": "Chicago", "timeZone": "America/Chicago", "enabled": True},
]


def run(config: Config, store: Store, run_id: str) -> None:
    state = store.start(run_id, "validate_seed")
    done = int(state.get("done", 0))
    for i, origin in enumerate(SEED_ORIGINS[done:], start=done):
        validate(config.schemas_dir, "Origin", origin)
        store.checkpoint(run_id, {"done": i + 1})
    log("info", "seed valid", run_id=run_id, origins=len(SEED_ORIGINS))
