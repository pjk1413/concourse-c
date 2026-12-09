#!/usr/bin/env bash
# Encrypted incremental backup of worker data (SQLite + archives). Patrick configures the repo.
# Restic reads its repo path and key material from the standard restic environment (see restic docs).
set -euo pipefail

DATA_DIR="${CONCOURSE_DATA_DIR:-/var/lib/concourse-worker}"

require_set() {
  local name="$1"
  if [[ -z "${!name:-}" ]]; then
    echo "${name} must be set before running backups" >&2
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

if [[ ! -d "$RESTIC_REPOSITORY" ]] && [[ "$RESTIC_REPOSITORY" == /* ]]; then
  mkdir -p "$RESTIC_REPOSITORY"
  restic init
fi

restic backup "$DATA_DIR" --tag concourse-worker
restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
restic check
