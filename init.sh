#!/usr/bin/env bash
# Install and verify the whole monorepo. Exits non-zero if anything fails.
#   ./init.sh                      install + verify
#   RUN_START_COMMAND=1 ./init.sh  also start the dev servers
set -euo pipefail
cd "$(dirname "$0")"

INSTALL_CMD="pnpm install --frozen-lockfile && (cd apps/worker && uv sync --quiet)"
VERIFY_CMD="pnpm verify && (cd apps/worker && uv run ruff check src tests && uv run ruff format --check src tests && uv run mypy && uv run pytest -q)"
START_CMD="pnpm dev"

echo "▸ repo: $(pwd)"
command -v pnpm >/dev/null || { echo "✗ pnpm missing: corepack enable && corepack prepare pnpm@10 --activate"; exit 1; }
command -v uv >/dev/null || { echo "✗ uv missing: curl -LsSf https://astral.sh/uv/install.sh | sh"; exit 1; }
git config core.hooksPath .githooks 2>/dev/null || true

echo "▸ install"; eval "$INSTALL_CMD"
echo "▸ build shared packages"; pnpm --filter @concourse/ui --filter @concourse/contracts build >/dev/null
echo "▸ verify"; eval "$VERIFY_CMD"
echo "✓ verified. Start everything with: $START_CMD   (api :8080, web :3000, tower :3001)"
if [ "${RUN_START_COMMAND:-0}" = "1" ]; then eval "$START_CMD"; fi
