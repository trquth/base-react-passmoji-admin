#!/bin/bash
# Typecheck, test and build into dist/.
# Usage: ./scripts/build-vite.sh [dev|prod] [--preview]    (default: prod)

source "$(dirname "$0")/common.sh"

MODE=${1:-prod}
check_mode "$MODE"

echo "📦 Building Passmoji admin"
echo "-----------------------------------"
echo "Mode: $MODE"
use_node
echo "Version: $(node -p 'require("./package.json").version')"
ensure_deps
build_app "$MODE"
echo "✅ Build ready in dist/"

if [ "$2" = "--preview" ]; then
  pnpm exec vite preview --port 4173 --open
fi
