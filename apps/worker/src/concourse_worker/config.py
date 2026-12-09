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

    @property
    def db_path(self) -> Path:
        return self.data_dir / "worker.sqlite3"


def load_config(env: dict[str, str] | None = None) -> Config:
    e = dict(os.environ) if env is None else env
    return Config(
        data_dir=Path(e.get("CONCOURSE_DATA_DIR", str(Path.home() / ".local/share/concourse-worker"))),
        schemas_dir=Path(e.get("CONCOURSE_SCHEMAS_DIR", str(REPO_ROOT / "packages/contracts/schemas"))),
        api_base=e.get("CONCOURSE_API_BASE", "http://localhost:8080"),
        publish_token=e.get("CONCOURSE_PUBLISH_TOKEN"),
        daily_cost_cap_usd=float(e.get("CONCOURSE_DAILY_COST_CAP_USD", "2.0")),
    )
