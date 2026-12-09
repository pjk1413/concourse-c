"""Entry point: `concourse-worker run <job> [--run-id ID]`. systemd timers call this (deploy/systemd)."""

from __future__ import annotations

import argparse
import sys
from collections.abc import Callable
from datetime import UTC, datetime

from .config import Config, load_config
from .jobs import validate_seed
from .log import log
from .store import RunAlreadySucceeded, Store

JOBS: dict[str, Callable[[Config, Store, str], None]] = {
    "validate_seed": validate_seed.run,
}


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(prog="concourse-worker")
    sub = p.add_subparsers(dest="cmd", required=True)
    r = sub.add_parser("run")
    r.add_argument("job", choices=sorted(JOBS))
    r.add_argument("--run-id", help="defaults to <job>-<UTC date>, so a timer firing twice a day is a no-op")
    args = p.parse_args(argv)

    config = load_config()
    store = Store(config.db_path)
    run_id = args.run_id or f"{args.job}-{datetime.now(UTC):%Y-%m-%d}"
    try:
        JOBS[args.job](config, store, run_id)
    except RunAlreadySucceeded:
        log("info", "run already succeeded; nothing to do", run_id=run_id)
        return 0
    except Exception as e:  # noqa: BLE001 - record any failure, then exit non-zero for systemd
        store.finish(run_id, ok=False, error=str(e))
        log("error", "run failed", run_id=run_id, error=str(e))
        return 1
    store.finish(run_id, ok=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
