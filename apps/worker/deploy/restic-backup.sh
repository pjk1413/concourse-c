#!/usr/bin/env bash
# Encrypted incremental backup of worker data (SQLite + archives). Patrick configures the repo.
set -euo pipefail

DATA_DIR="${CONCOURSE_DATA_DIR:-/var/lib/concourse-worker}"
: "${RESTIC_REPOSITORY:?set RESTIC_REPOSITORY (e.g. /mnt/backup/concourse-restic)}"
: "${RESTIC_PASSWORD_FILE:?set RESTIC_PASSWORD_FILE to a root-readable secret file}"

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
