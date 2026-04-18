#!/usr/bin/env bash
# Push dist/ to itch.io using butler.
#
# Prerequisites:
#   - butler installed and on PATH (https://itch.io/docs/butler/installing.html)
#   - `butler login` has been run once
#   - .env exists with ITCH_TARGET=<user>/<game> and ITCH_CHANNEL=<channel>
#   - `npm run build` has produced dist/ (deploy:itch does this automatically)

set -euo pipefail

if [[ -f .env ]]; then
  # shellcheck disable=SC1091
  set -a; . ./.env; set +a
fi

: "${ITCH_TARGET:?Set ITCH_TARGET in .env (format: user/game)}"
: "${ITCH_CHANNEL:?Set ITCH_CHANNEL in .env (e.g. web)}"

if ! command -v butler >/dev/null 2>&1; then
  echo "error: butler not found on PATH." >&2
  echo "  install: https://itch.io/docs/butler/installing.html" >&2
  exit 1
fi

if [[ ! -d dist ]]; then
  echo "error: dist/ not found. Run 'npm run build' first." >&2
  exit 1
fi

VERSION="$(node -p "require('./package.json').version")"

echo "Pushing dist/ to ${ITCH_TARGET}:${ITCH_CHANNEL} (v${VERSION})"
butler push dist "${ITCH_TARGET}:${ITCH_CHANNEL}" --userversion "${VERSION}"
echo "Done. View status: butler status ${ITCH_TARGET}:${ITCH_CHANNEL}"
