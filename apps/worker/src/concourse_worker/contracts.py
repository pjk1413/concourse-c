"""Validate data against the shared contracts (exported from packages/contracts as JSON Schema).

The TypeScript package is the source of truth. Do not hand-write schemas here: run
`pnpm --filter @concourse/contracts build` to refresh packages/contracts/schemas/.
"""

from __future__ import annotations

import json
from functools import cache
from pathlib import Path
from typing import Any

from jsonschema import Draft7Validator


class ContractError(ValueError):
    """Raised when data does not match a shared contract. The message lists every problem."""


@cache
def _validator(schemas_dir: Path, name: str) -> Draft7Validator:
    path = schemas_dir / f"{name}.json"
    if not path.exists():
        raise ContractError(f"No schema {path}. Run: pnpm --filter @concourse/contracts build")
    return Draft7Validator(json.loads(path.read_text()))


def validate(schemas_dir: Path, name: str, data: Any) -> None:
    errors = sorted(_validator(schemas_dir, name).iter_errors(data), key=lambda e: list(e.path))
    if errors:
        detail = "; ".join(f"{'/'.join(map(str, e.path)) or '<root>'}: {e.message}" for e in errors)
        raise ContractError(f"{name} contract violated: {detail}")
