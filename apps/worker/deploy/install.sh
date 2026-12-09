#!/usr/bin/env bash
# Ubuntu box bootstrap for the Concourse C worker. Patrick runs this on the real server.
# Creates the service user, directories, venv, systemd units and restic backup timer.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REPO_ROOT="$(cd "$ROOT/../.." && pwd)"
USER_NAME="${CONCOURSE_USER:-concourse}"
DATA_DIR="${CONCOURSE_DATA_DIR:-/var/lib/concourse-worker}"
ENV_FILE="${CONCOURSE_ENV_FILE:-/etc/concourse/worker.env}"
INSTALL_ROOT="${CONCOURSE_INSTALL_ROOT:-/opt/concourse-c}"

if [[ "$(id -u)" -ne 0 ]]; then
  echo "install.sh must run as root (sudo)" >&2
  exit 1
fi

if ! id -u "$USER_NAME" >/dev/null 2>&1; then
  useradd --system --home-dir "$DATA_DIR" --shell /usr/sbin/nologin "$USER_NAME"
fi

mkdir -p "$DATA_DIR" "$DATA_DIR/archives" /etc/concourse /var/backups/concourse-worker
if [[ ! -f "$ENV_FILE" ]]; then
  install -m 0640 -o root -g "$USER_NAME" "$ROOT/.env.example" "$ENV_FILE"
  echo "wrote $ENV_FILE — set CONCOURSE_PUBLISH_TOKEN before enabling timers" >&2
fi

mkdir -p "$INSTALL_ROOT"
if [[ "$REPO_ROOT" != "$INSTALL_ROOT" ]]; then
  rsync -a --delete --exclude .venv --exclude __pycache__ --exclude .pytest_cache "$REPO_ROOT/" "$INSTALL_ROOT/"
fi

WORKER_DIR="$INSTALL_ROOT/apps/worker"
cd "$WORKER_DIR"
if ! command -v uv >/dev/null 2>&1; then
  curl -LsSf https://astral.sh/uv/install.sh | sh
  export PATH="${HOME}/.local/bin:/root/.local/bin:${PATH}"
fi
uv sync --quiet
chown -R "$USER_NAME:$USER_NAME" "$DATA_DIR" /var/backups/concourse-worker
chown -R root:"$USER_NAME" "$WORKER_DIR/.venv"

install -m 0644 "$ROOT/deploy/systemd/concourse-research.service" /etc/systemd/system/
install -m 0644 "$ROOT/deploy/systemd/concourse-research.timer" /etc/systemd/system/
install -m 0644 "$ROOT/deploy/systemd/concourse-backup.service" /etc/systemd/system/
install -m 0644 "$ROOT/deploy/systemd/concourse-backup.timer" /etc/systemd/system/
install -m 0755 "$ROOT/deploy/restic-backup.sh" /usr/local/sbin/concourse-restic-backup
install -m 0755 "$ROOT/deploy/restic-restore-test.sh" /usr/local/sbin/concourse-restic-restore-test

systemctl daemon-reload
systemctl enable concourse-research.timer concourse-backup.timer
echo "install complete. Review $ENV_FILE, then: systemctl start concourse-research.timer concourse-backup.timer"
