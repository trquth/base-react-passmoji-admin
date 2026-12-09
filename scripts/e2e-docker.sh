#!/bin/bash
# The mocked e2e suite (desktop + phone, screenshots included) inside the official Playwright Linux image,
# so screenshots render like the baselines. CI runs this; `pnpm e2e:screens` runs only the screenshot tests.
# Usage: ./scripts/e2e-docker.sh [playwright args]    e.g. --grep @screens --update-snapshots
# Needs Docker. node_modules inside the container is its own volume: the macOS one has the wrong native binaries.

set -e
cd "$(dirname "$0")/.."

PW_VERSION=$(node -p 'require("./package.json").devDependencies["@playwright/test"]')
PNPM_VERSION=$(node -p 'require("./package.json").packageManager.split("@")[1]')
IMAGE="mcr.microsoft.com/playwright:v${PW_VERSION}-noble"

echo "🎭 Playwright in $IMAGE"
docker run --rm --ipc=host \
  -v "$PWD":/work -v /work/node_modules -w /work \
  -e CI="${CI:-}" -e E2E_SCREENS=1 \
  "$IMAGE" /bin/bash -c "npm install -g pnpm@${PNPM_VERSION} >/dev/null && pnpm install --frozen-lockfile >/dev/null && pnpm exec playwright test --project desktop --project phone $*"
