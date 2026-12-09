#!/bin/bash
# Start the dev server.
# Usage: ./scripts/run-vite.sh [dev|prod] [port]     (defaults: dev, 5173)

source "$(dirname "$0")/common.sh"

MODE=${1:-dev}
PORT=${2:-5173}
check_mode "$MODE"

echo "🏎️ Starting Passmoji admin"
echo "-----------------------------------"
echo "Mode: $MODE"
use_node
ensure_deps

pnpm exec vite --mode "$MODE" --port "$PORT" --open
