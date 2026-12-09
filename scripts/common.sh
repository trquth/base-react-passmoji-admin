#!/bin/bash
# Shared helpers for run / build / deploy scripts. Source it, don't run it.

set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

# Validate the mode argument: dev | prod
check_mode() {
  if [ "$1" != "dev" ] && [ "$1" != "prod" ]; then
    echo "❌ Unknown mode '$1' (use: dev | prod)"
    exit 1
  fi
  if [ ! -f ".env.$1.local" ]; then
    echo "⚠️  .env.$1.local not found — falling back to .env"
  fi
}

# Use the Node version pinned in .nvmrc
use_node() {
  export NVM_DIR="$HOME/.nvm"
  if [ -s "$NVM_DIR/nvm.sh" ]; then
    \. "$NVM_DIR/nvm.sh"
    nvm use >/dev/null || nvm install
  fi
  echo "Node $(node -v)"
}

# Install dependencies when node_modules is missing or older than the lockfile
ensure_deps() {
  if [ ! -d node_modules ] || [ pnpm-lock.yaml -nt node_modules ]; then
    echo "📥 Installing dependencies..."
    pnpm install
  fi
}

# Typecheck + unit tests + Vite build for the given mode
build_app() {
  echo "🔎 Typechecking..."
  pnpm exec tsc --noEmit -p tsconfig.app.json
  echo "🧪 Running tests..."
  pnpm exec vitest run
  echo "📦 Building (mode: $1)..."
  pnpm exec vite build --mode "$1"
}
