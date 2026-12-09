"""All configuration is read here, once. Nothing else reads os.environ."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[4]


@dataclass(frozen=True)
class Config:
    data_dir: Path
    schemas_dir: Path
    api_base: str
    # Machine identity for the restricted publish endpoint (spec 012). Never a database credential.
    publish_token: str | None
    daily_cost_cap_usd: float
    source_hosts: frozenset[str]
    max_concurrency: int
    per_host_rate_per_minute: float
    archive_retention_days: int

    @property
    def db_path(self) -> Path:
        return self.data_dir / "worker.sqlite3"

    @property
    def archive_dir(self) -> Path:
        return self.data_dir / "archives"


def _hosts(raw: str) -> frozenset[str]:
    return frozenset(h.strip().lower() for h in raw.split(",") if h.strip())


def load_config(env: dict[str, str] | None = None) -> Config:
    e = dict(os.environ) if env is None else env
    return Config(
        data_dir=Path(e.get("CONCOURSE_DATA_DIR", str(Path.home() / ".local/share/concourse-worker"))),
        schemas_dir=Path(e.get("CONCOURSE_SCHEMAS_DIR", str(REPO_ROOT / "packages/contracts/schemas"))),
        api_base=e.get("CONCOURSE_API_BASE", "http://localhost:8080").rstrip("/"),
        publish_token=e.get("CONCOURSE_PUBLISH_TOKEN"),
        daily_cost_cap_usd=float(e.get("CONCOURSE_DAILY_COST_CAP_USD", "2.0")),
        source_hosts=_hosts(e.get("CONCOURSE_SOURCE_HOSTS", "")),
        max_concurrency=max(1, int(e.get("CONCOURSE_MAX_CONCURRENCY", "2"))),
        per_host_rate_per_minute=float(e.get("CONCOURSE_PER_HOST_RATE_PER_MINUTE", "6")),
        archive_retention_days=max(1, int(e.get("CONCOURSE_ARCHIVE_RETENTION_DAYS", "30"))),
    )
