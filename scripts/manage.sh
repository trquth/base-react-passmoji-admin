#!/bin/bash
# One entry point for every project script.
#   ./scripts/manage.sh                 → interactive menu
#   ./scripts/manage.sh <command> [...] → run a command directly (see `help`)

set -e
SCRIPTS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPTS_DIR")"
cd "$PROJECT_ROOT"

# icon | command | description | how to run it (arguments are appended)
COMMANDS=(
  "🚀|run|Start the dev server (args: [dev or prod] [port])|$SCRIPTS_DIR/run-vite.sh"
  "📦|build|Typecheck, test and build into dist/ (args: [prod or dev])|$SCRIPTS_DIR/build-vite.sh"
  "👀|preview|Production build, then serve dist/ on :4173|$SCRIPTS_DIR/build-vite.sh prod --preview"
  "🌍|deploy|Build and deploy to Cloudflare Pages (args: [prod or dev])|$SCRIPTS_DIR/deploy-pages.sh"
  "🔖|release|Set version, tag and push to deploy via CI (args: [patch, minor, major, X.Y.Z or current] [--dry-run])|$SCRIPTS_DIR/release.sh"
  "🧪|test|Run unit tests|pnpm exec vitest run"
  "🔎|typecheck|Typecheck only|pnpm exec tsc --noEmit -p tsconfig.app.json"
  "📥|install|Install dependencies|pnpm install"
  "🧹|clean|Remove dist/ and Vite caches|rm -rf dist node_modules/.vite node_modules/.tmp"
  "🔑|login|Log in to Cloudflare (needed once for deploy)|pnpm exec wrangler login"
)

# Commands shown in the interactive menu, in order. Every command in COMMANDS
# can still be run directly: ./scripts/manage.sh <command> (see `help`).
MENU_COMMANDS=(run build release install clean)

use_node() {
  export NVM_DIR="$HOME/.nvm"
  if [ -s "$NVM_DIR/nvm.sh" ]; then
    \. "$NVM_DIR/nvm.sh"
    nvm use >/dev/null || nvm install
  fi
}

current_version() { node -p 'require("./package.json").version'; }

# "now 1.0.7 · patch → 1.0.8 · minor → 1.1.0 · major → 2.0.0"
version_hint() {
  node -e 'const v=process.argv[1];const [a,b,c]=v.split(".").map(Number);console.log(`🔹 now ${v} · patch → ${a}.${b}.${c+1} · minor → ${a}.${b+1}.0 · major → ${a+1}.0.0`)' "$(current_version)"
}

print_help() {
  echo "Passmoji admin — script manager"
  echo
  echo "Usage: ./scripts/manage.sh [command] [args]   (or: pnpm manage [command] [args])"
  echo
  echo "Commands:"
  for entry in "${COMMANDS[@]}"; do
    IFS='|' read -r icon name desc _ <<<"$entry"
    printf "  %s %-12s %s\n" "$icon" "$name" "$desc"
  done
  printf "  %s %-12s %s\n" "❓" "help" "Show this help"
  echo
  echo "Run with no command for an interactive menu (${MENU_COMMANDS[*]}, quit with q)."
}

run_command() {
  local wanted="$1"
  shift
  for entry in "${COMMANDS[@]}"; do
    IFS='|' read -r icon name _ action <<<"$entry"
    if [ "$name" = "$wanted" ]; then
      use_node
      echo "$icon $name $*"
      # shellcheck disable=SC2086
      $action "$@"
      return
    fi
  done
  echo "❌ Unknown command '$wanted'"
  echo
  print_help
  exit 1
}

menu() {
  use_node
  echo "Passmoji admin v$(current_version) — what do you want to do?"
  local labels=() wanted entry icon name desc
  for wanted in "${MENU_COMMANDS[@]}"; do
    for entry in "${COMMANDS[@]}"; do
      IFS='|' read -r icon name desc _ <<<"$entry"
      [ "$name" = "$wanted" ] && labels+=("$icon $name — $desc")
    done
  done
  labels+=("👋 quit (q)")
  PS3="Choose a number (q to quit): "
  select choice in "${labels[@]}"; do
    if [ "$REPLY" = "${#labels[@]}" ] || [[ "$REPLY" =~ ^([qQ]|quit)$ ]]; then
      exit 0
    elif [ -n "$choice" ]; then
      name="${MENU_COMMANDS[$((REPLY - 1))]}"
      [ "$name" = "release" ] && version_hint
      read -r -p "Arguments (Enter for defaults): " args
      # shellcheck disable=SC2086
      run_command "$name" $args
      exit 0
    else
      echo "Pick a number from the list, or q to quit."
    fi
  done
}

case "${1:-}" in
  "") menu ;;
  help | -h | --help) print_help ;;
  *) run_command "$@" ;;
esac
