"""Structured logging only (ruff T20 bans print). One JSON object per line to stderr, read by journald."""

from __future__ import annotations

import json
import sys
from datetime import UTC, datetime
from typing import Any


def log(level: str, msg: str, **fields: Any) -> None:
    line = {"severity": level.upper(), "msg": msg, "time": datetime.now(UTC).isoformat(), **fields}
    sys.stderr.write(json.dumps(line, default=str) + "\n")
