#!/usr/bin/env bash
# Restore the latest snapshot into a temp dir and verify worker.sqlite3 is present.
# Safe dry-run style check; does not overwrite the live data directory.
set -euo pipefail

: "${RESTIC_REPOSITORY:?set RESTIC_REPOSITORY}"
: "${RESTIC_PASSWORD_FILE:?set RESTIC_PASSWORD_FILE}"

if ! command -v restic >/dev/null 2>&1; then
  echo "restic is not installed" >&2
  exit 1
fi

TMP="$(mktemp -d /tmp/concourse-restic-restore.XXXXXX)"
cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT

restic restore latest --target "$TMP"
if ! find "$TMP" -name 'worker.sqlite3' | grep -q .; then
  echo "restore test failed: worker.sqlite3 missing from snapshot" >&2
  exit 1
fi
echo "restore test ok: worker.sqlite3 present under $TMP"
