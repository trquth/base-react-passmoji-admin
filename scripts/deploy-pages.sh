#!/bin/bash
# Build and deploy to Cloudflare Pages (project from wrangler.toml).
# Usage: ./scripts/deploy-pages.sh [prod|dev]
#   prod → production branch "main" (https://passmoji-admin.pages.dev)
#   dev  → preview branch "dev"     (https://dev.passmoji-admin.pages.dev)

source "$(dirname "$0")/common.sh"

MODE=${1:-prod}
check_mode "$MODE"
BRANCH=$([ "$MODE" = "prod" ] && echo "main" || echo "dev")

echo "☁️ Deploying Passmoji admin to Cloudflare Pages"
echo "-----------------------------------"
echo "Mode: $MODE · Branch: $BRANCH"
use_node
ensure_deps

if ! pnpm exec wrangler whoami 2>/dev/null | grep -q "You are logged in"; then
  echo "❌ Not logged in to Cloudflare. Run: pnpm exec wrangler login"
  exit 1
fi

build_app "$MODE"
pnpm exec wrangler pages deploy --branch "$BRANCH" --commit-dirty=true
echo "✅ Deployed ($BRANCH)"
