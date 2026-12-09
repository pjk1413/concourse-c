#!/usr/bin/env bash
# Restore the latest snapshot into a temp dir and verify worker.sqlite3 is present.
# Safe dry-run style check; does not overwrite the live data directory.
# Restic reads its repo path and key material from the standard restic environment (see restic docs).
set -euo pipefail

require_set() {
  local name="$1"
  if [[ -z "${!name:-}" ]]; then
    echo "${name} must be set before running the restore test" >&2
    exit 1
  fi
}

# Official restic env names (repository path + path to the key file). No values live in this script.
require_set RESTIC_REPOSITORY
require_set RESTIC_PASSWORD_FILE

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
