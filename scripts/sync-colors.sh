#!/bin/bash

# Generate CSS color variables in app.css from ColorSchema in app-colors.ts

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
COLORS_FILE="$PROJECT_ROOT/src/constants/app-colors.ts"
CSS_FILE="$PROJECT_ROOT/src/styles/app.css"

if [ ! -f "$COLORS_FILE" ]; then
  echo "❌ Error: Color schema file not found at $COLORS_FILE"
  exit 1
fi

if [ ! -f "$CSS_FILE" ]; then
  echo "❌ Error: CSS file not found at $CSS_FILE"
  exit 1
fi

COLOR_DEFS=""
while IFS= read -r line; do
  if [[ $line =~ static\ readonly\ ([A-Z0-9_]+)\ =\ \"(#[0-9a-fA-F]+)\" ]]; then
    name="${BASH_REMATCH[1]}"
    value=$(printf '%s' "${BASH_REMATCH[2]}" | tr '[:upper:]' '[:lower:]')
    kebab_name=$(echo "$name" | tr '[:upper:]' '[:lower:]' | sed 's/_/-/g')
    COLOR_DEFS+="  --color-w-$kebab_name: $value;"$'\n'
  fi
done < <(sed -n '/^export class ColorSchema/,/^}/p' "$COLORS_FILE")

if [ -z "$COLOR_DEFS" ]; then
  echo "❌ Error: No colors were found in ColorSchema"
  exit 1
fi

HEAD_PART=$(sed -n '1,/\*START/p' "$CSS_FILE" | sed '$d')
TAIL_PART=$(sed -n '/\*END/,$p' "$CSS_FILE" | tail -n +2 | awk 'BEGIN { skip = 1 } skip && NF == 0 { next } { skip = 0; print }')

{
  echo "$HEAD_PART"
  echo "  /*START :: Custom Colors - Auto-generated from ColorSchema in src/constants/app-colors.ts */"
  echo ""
  echo "$COLOR_DEFS"
  echo "  /*END :: Custom Colors - Auto-generated from ColorSchema in src/constants/app-colors.ts */"
  echo "$TAIL_PART"
} > "$CSS_FILE"

color_count=$(grep -c "^  --color-w-" "$CSS_FILE" || echo "0")

echo "✅ app.css color variables updated successfully"
echo "📝 Output: $CSS_FILE"
echo "🎨 Colors configured: $color_count"