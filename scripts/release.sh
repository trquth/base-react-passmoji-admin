#!/bin/bash
# Release a new version: set the version in package.json, commit, tag vX.Y.Z and push.
# Pushing the tag triggers GitHub Actions (.github/workflows/ci.yml), which
# typechecks, tests, builds and deploys to Cloudflare Pages production.
#
# Usage: ./scripts/release.sh [patch|minor|major|X.Y.Z|current] [--dry-run] [--yes]
#   patch|minor|major  bump the latest released version
#   X.Y.Z              release exactly this version (written into package.json)
#   current            release the version already in package.json (e.g. one you edited by hand)
#   (none)             "current" when package.json is ahead of the latest tag, otherwise "patch"
#   --dry-run          show what would happen, change nothing
#   --yes              skip the confirmation prompt
#
# The working tree must be clean, except for a change to "version" in package.json,
# which becomes part of the release commit.

source "$(dirname "$0")/common.sh"

BUMP=""
DRY_RUN=false
ASSUME_YES=false
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=true ;;
    --yes | -y) ASSUME_YES=true ;;
    patch | minor | major | current) BUMP="$arg" ;;
    [0-9]*.[0-9]*.[0-9]*) BUMP="$arg" ;;
    *)
      echo "❌ Unknown argument '$arg'"
      echo "   Usage: ./scripts/release.sh [patch|minor|major|X.Y.Z|current] [--dry-run] [--yes]"
      exit 1
      ;;
  esac
done

fail() {
  echo "❌ $1"
  [ -n "$2" ] && echo "   💡 $2"
  exit 1
}

# Semver helpers (node is available once use_node has run)
semver_max() { node -e 'const v=process.argv.slice(1).filter(x=>/^\d+\.\d+\.\d+$/.test(x));const n=s=>s.split(".").map(Number);v.sort((a,b)=>{const x=n(a),y=n(b);return x[0]-y[0]||x[1]-y[1]||x[2]-y[2]});console.log(v.pop()||"0.0.0")' "$@"; }
semver_bump() { node -e 'const [v,k]=process.argv.slice(1);let [a,b,c]=v.split(".").map(Number);if(k==="major"){a++;b=0;c=0}else if(k==="minor"){b++;c=0}else c++;console.log([a,b,c].join("."))' "$1" "$2"; }
semver_gt() { node -e 'const n=s=>s.split(".").map(Number);const [x,y]=process.argv.slice(1).map(n);process.exit((x[0]-y[0]||x[1]-y[1]||x[2]-y[2])>0?0:1)' "$1" "$2"; }

echo "🔖 Releasing Passmoji admin"
echo "-----------------------------------"
use_node

# 1. Pre-flight checks
echo "🔍 [1/5] Checking the repository..."
git rev-parse --git-dir >/dev/null 2>&1 || fail "Not a git repository"

BRANCH="$(git branch --show-current)"
[ "$BRANCH" = "main" ] || fail "You're on '$BRANCH'. Releases are made from main." "git switch main"

# Is package.json's only change its "version"? (Compares HEAD and the working copy with version removed.)
only_version_changed() {
  node -e '
    const { execSync } = require("child_process");
    const strip = (txt) => { const p = JSON.parse(txt); delete p.version; return JSON.stringify(p); };
    const head = execSync("git show HEAD:package.json", { encoding: "utf8" });
    const work = require("fs").readFileSync("package.json", "utf8");
    process.exit(strip(head) === strip(work) ? 0 : 1);
  '
}

DIRTY="$(git status --porcelain)"
VERSION_EDITED=false
if [ "$DIRTY" = " M package.json" ] || [ "$DIRTY" = "M  package.json" ] || [ "$DIRTY" = "MM package.json" ]; then
  only_version_changed || fail "package.json has changes besides \"version\"." "Commit them first; only a version change can be released uncommitted."
  VERSION_EDITED=true
elif [ -n "$DIRTY" ]; then
  echo "$DIRTY" | sed 's/^/     /'
  fail "Uncommitted changes (listed above)." "Commit or stash them first. (An edited \"version\" in package.json is allowed.)"
fi

git fetch --quiet --tags origin || fail "Couldn't reach origin." "Check your network and SSH access."
BEHIND="$(git rev-list --count HEAD..origin/main 2>/dev/null || echo 0)"
[ "$BEHIND" = "0" ] || fail "Local main is $BEHIND commit(s) behind origin/main." "git pull --rebase"
AHEAD="$(git rev-list --count origin/main..HEAD 2>/dev/null || echo 0)"
if $VERSION_EDITED; then
  echo "   ✅ main, up to date with origin ($AHEAD local commit(s) to push); package.json version edited"
else
  echo "   ✅ main, clean, up to date with origin ($AHEAD local commit(s) to push)"
fi

# 2. Work out the version
echo "🔢 [2/5] Working out the version..."
PKG_VERSION="$(node -p 'require("./package.json").version')"
TAGS="$( (git tag --list 'v*'; git ls-remote --tags --refs origin 'v*' | sed 's#.*refs/tags/##') | sed 's/^v//' | sort -u)"
[[ "$PKG_VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "package.json version '$PKG_VERSION' isn't X.Y.Z."
# shellcheck disable=SC2086
LATEST="$(semver_max $TAGS)"                       # latest released version (0.0.0 if none)
BASE="$(semver_max "$PKG_VERSION" "$LATEST")"      # starting point for patch|minor|major

# No argument: release package.json's version if it's ahead of the latest tag, otherwise bump the patch
if [ -z "$BUMP" ]; then
  if semver_gt "$PKG_VERSION" "$LATEST"; then BUMP="current"; else BUMP="patch"; fi
fi

if [ "$BUMP" = "current" ]; then
  NEW="$PKG_VERSION"
  semver_gt "$NEW" "$LATEST" || fail "package.json's version $NEW isn't higher than the latest release $LATEST." "Edit \"version\" in package.json, or use patch|minor|major."
elif [[ "$BUMP" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  NEW="$BUMP"
  semver_gt "$NEW" "$LATEST" || fail "$NEW isn't higher than the latest release $LATEST." "Pick a higher version, or use patch|minor|major."
else
  NEW="$(semver_bump "$BASE" "$BUMP")"
fi
TAG="v$NEW"
echo "$TAGS" | grep -qx "$NEW" && fail "Tag $TAG already exists." "Pick another version."
echo "   ✅ latest release $LATEST · package.json $PKG_VERSION → releasing $NEW ($BUMP)"

# 3. Local checks before anything is pushed (CI repeats them, plus the build)
echo "🧪 [3/5] Typechecking and testing..."
ensure_deps
pnpm exec tsc --noEmit -p tsconfig.app.json
pnpm exec vitest run --silent >/dev/null || fail "Unit tests failed." "Run pnpm test to see the failures."
echo "   ✅ typecheck and tests passed"

# 4. Summary and confirmation
LAST_TAG="$(git describe --tags --abbrev=0 --match 'v*' 2>/dev/null || true)"
echo "📋 [4/5] Summary"
echo "   Version:  $PKG_VERSION (package.json) → $NEW"
echo "   Tag:      $TAG on main"
echo "   Changes since ${LAST_TAG:-the first commit}:"
git log --oneline ${LAST_TAG:+$LAST_TAG..}HEAD | head -20 | sed 's/^/     /'
echo "   Will push: main + $TAG to origin → CI tests, builds and deploys to production"

if $DRY_RUN; then
  echo
  echo "🧪 Dry run: nothing was changed."
  exit 0
fi

if ! $ASSUME_YES; then
  read -r -p "   ❓ Release $TAG? [y/N] " answer
  [[ "$answer" =~ ^[Yy]([Ee][Ss])?$ ]] || { echo "   ⏭️  Cancelled, nothing was changed."; exit 0; }
fi

# 5. Bump, commit, tag, push
echo "🚀 [5/5] Releasing $TAG..."
node -e 'const fs=require("fs");const p=JSON.parse(fs.readFileSync("package.json","utf8"));p.version=process.argv[1];fs.writeFileSync("package.json",JSON.stringify(p,null,2)+"\n")' "$NEW"
COMMITTED=false
if ! git diff --quiet HEAD -- package.json; then
  git add package.json
  git commit --quiet -m "chore(release): $TAG"
  COMMITTED=true
fi
git tag -a "$TAG" -m "Release $TAG"
echo "   ✅ package.json set to $NEW, tagged $TAG"

undo_hint() {
  echo "   To undo locally:"
  echo "     git tag -d $TAG"
  if $COMMITTED && $VERSION_EDITED; then
    echo "     git reset --soft HEAD~1    # keeps your edited version in package.json"
  elif $COMMITTED; then
    echo "     git reset --soft HEAD~1 && git restore --staged package.json && git checkout -- package.json"
  fi
}

git push --quiet origin main || { echo "❌ Pushing main failed; the tag was not pushed."; undo_hint; exit 1; }
git push --quiet origin "$TAG" || { echo "❌ Pushing $TAG failed (main was pushed)."; echo "   Retry with: git push origin $TAG"; exit 1; }
echo "   ✅ pushed main and $TAG"

# Actions URL from the origin remote: git@host:owner/repo.git or https://host/owner/repo(.git)
REPO_PATH="$(git remote get-url origin | sed -E 's#^(git@[^:]+:|https?://[^/]+/)##; s#\.git$##')"
echo
echo "🎉 Released $TAG"
echo "   CI and deploy: https://github.com/$REPO_PATH/actions"
echo "   Live site:     https://passmoji-admin.pages.dev (after the deploy job finishes)"
