"""SQLite job store: run IDs, checkpoints, retry state, cost ledger and heartbeat.
Local working data only: no traveler data ever lands here (docs/design-docs/data-zones.md)."""

from __future__ import annotations

import json
import sqlite3
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

SCHEMA = """
create table if not exists runs (
  run_id text primary key,
  job text not null,
  status text not null check (status in ('running','succeeded','failed')),
  started_at text not null,
  finished_at text,
  checkpoint text not null default '{}',
  error text
);
create table if not exists heartbeat (
  id integer primary key check (id = 1),
  last_seen_at text not null,
  last_run_id text
);
create table if not exists costs (
  id integer primary key autoincrement,
  day text not null,
  amount_usd real not null,
  note text not null default '',
  created_at text not null
);
create index if not exists costs_day_idx on costs(day);
"""


def _now() -> str:
    return datetime.now(UTC).isoformat()


def _utc_day() -> str:
    return datetime.now(UTC).strftime("%Y-%m-%d")


class Store:
    def __init__(self, path: Path) -> None:
        path.parent.mkdir(parents=True, exist_ok=True)
        self.db = sqlite3.connect(path)
        self.db.executescript(SCHEMA)

    def start(self, run_id: str, job: str) -> dict[str, Any]:
        """Start a run, or resume it from its checkpoint if the same run_id failed or was interrupted.
        A run that already succeeded is not repeated (idempotent publication)."""
        row = self.db.execute("select status, checkpoint from runs where run_id = ?", (run_id,)).fetchone()
        if row and row[0] == "succeeded":
            raise RunAlreadySucceeded(run_id)
        if row:
            self.db.execute("update runs set status='running', error=null where run_id=?", (run_id,))
            self.db.commit()
            return dict(json.loads(row[1]))
        self.db.execute(
            "insert into runs (run_id, job, status, started_at) values (?,?,?,?)", (run_id, job, "running", _now())
        )
        self.db.commit()
        return {}

    def checkpoint(self, run_id: str, state: dict[str, Any]) -> None:
        self.db.execute("update runs set checkpoint=? where run_id=?", (json.dumps(state), run_id))
        self.db.commit()

    def finish(self, run_id: str, ok: bool, error: str | None = None) -> None:
        self.db.execute(
            "update runs set status=?, finished_at=?, error=? where run_id=?",
            ("succeeded" if ok else "failed", _now(), error, run_id),
        )
        self.db.execute(
            "insert into heartbeat (id, last_seen_at, last_run_id) values (1, ?, ?) "
            "on conflict(id) do update set last_seen_at=excluded.last_seen_at, last_run_id=excluded.last_run_id",
            (_now(), run_id),
        )
        self.db.commit()

    def status(self, run_id: str) -> str | None:
        row = self.db.execute("select status from runs where run_id=?", (run_id,)).fetchone()
        return None if row is None else str(row[0])

    def heartbeat(self) -> dict[str, str | None]:
        row = self.db.execute("select last_seen_at, last_run_id from heartbeat where id = 1").fetchone()
        if row is None:
            return {"lastSeenAt": None, "lastRunId": None}
        return {"lastSeenAt": str(row[0]), "lastRunId": None if row[1] is None else str(row[1])}

    def spend_today_usd(self) -> float:
        row = self.db.execute("select coalesce(sum(amount_usd), 0) from costs where day = ?", (_utc_day(),)).fetchone()
        return float(row[0] if row else 0.0)

    def record_spend(self, amount_usd: float, note: str = "") -> None:
        if amount_usd < 0:
            raise ValueError("spend amount must be non-negative")
        self.db.execute(
            "insert into costs (day, amount_usd, note, created_at) values (?,?,?,?)",
            (_utc_day(), amount_usd, note, _now()),
        )
        self.db.commit()


class RunAlreadySucceeded(Exception):
    pass
