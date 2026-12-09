"""Entry point: `concourse-worker run <job> [--run-id ID]`. systemd timers call this (deploy/systemd)."""

from __future__ import annotations

import argparse
import sys
from collections.abc import Callable
from datetime import UTC, datetime

from .api_client import ApiClient
from .config import Config, load_config
from .guards import CostCapExceeded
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
    client = ApiClient(config.api_base, config.publish_token)
    run_id = args.run_id or f"{args.job}-{datetime.now(UTC):%Y-%m-%d}"
    exit_code = 0
    try:
        JOBS[args.job](config, store, run_id)
    except RunAlreadySucceeded:
        log("info", "run already succeeded; nothing to do", run_id=run_id)
        _push_heartbeat(client, store, run_id, status="succeeded")
        return 0
    except CostCapExceeded as e:
        store.finish(run_id, ok=False, error=str(e))
        log("error", "run failed: cost cap", run_id=run_id, error=str(e))
        _push_heartbeat(client, store, run_id, status="failed")
        return 1
    except Exception as e:  # noqa: BLE001 - record any failure, then exit non-zero for systemd
        store.finish(run_id, ok=False, error=str(e))
        log("error", "run failed", run_id=run_id, error=str(e))
        _push_heartbeat(client, store, run_id, status="failed")
        return 1
    store.finish(run_id, ok=True)
    _push_heartbeat(client, store, run_id, status="succeeded")
    return exit_code


def _push_heartbeat(client: ApiClient, store: Store, run_id: str, *, status: str) -> None:
    payload = {**store.heartbeat(), "runId": run_id, "status": status}
    try:
        client.push_heartbeat(payload)
    except Exception as e:  # noqa: BLE001 - heartbeat must not mask job outcome
        log("warn", "heartbeat push failed", run_id=run_id, error=str(e))


if __name__ == "__main__":
    sys.exit(main())
