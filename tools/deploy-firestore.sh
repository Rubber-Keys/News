#!/usr/bin/env bash
# Safe Firestore deployment script with explicit project targeting
# Prevents accidental deployment to the wrong Firebase project
set -euo pipefail

EXPECTED_PROJECT="rubber-keys"

# Default values
PROJECT=""
WHAT="all"
YES_FLAG=""
ALLOW_OTHER=""

usage() {
  cat <<EOF
Usage: $(basename "$0") --project PROJECT [OPTIONS]

Safe Firestore deployment that prevents accidental deploys to wrong projects.

Required:
  --project PROJECT      Firebase project ID (REQUIRED, no default)

Options:
  --only rules           Deploy only security rules
  --only indexes         Deploy only indexes
  --only all             Deploy both rules and indexes (default)
  --yes                  Skip confirmation prompt
  --allow-other-project  Allow deploying to projects other than '$EXPECTED_PROJECT'

Examples:
  $(basename "$0") --project rubber-keys
  $(basename "$0") --project rubber-keys --only rules
  $(basename "$0") --project rubber-keys --only indexes --yes

Safety features:
- Requires explicit --project (never uses 'firebase use' or .firebaserc)
- Checks project is '$EXPECTED_PROJECT' (override with --allow-other-project)
- Shows project info, logged-in account, and file hashes before deploying
- Runs --dry-run first
- Requires typing project ID to confirm (unless --yes)
- Verifies deployment output mentions the target project

EOF
  exit 1
}

# Parse arguments
while [[ $# -gt 0 ]]; do
  case $1 in
    --project)
      PROJECT="${2:-}"
      if [[ -z "$PROJECT" ]]; then
        echo "Error: --project requires a value" >&2
        exit 1
      fi
      shift 2
      ;;
    --only)
      WHAT="${2:-}"
      if [[ ! "$WHAT" =~ ^(rules|indexes|all)$ ]]; then
        echo "Error: --only must be 'rules', 'indexes', or 'all'" >&2
        exit 1
      fi
      shift 2
      ;;
    --yes)
      YES_FLAG="--yes"
      shift
      ;;
    --allow-other-project)
      ALLOW_OTHER="true"
      shift
      ;;
    --help|-h)
      usage
      ;;
    *)
      echo "Error: Unknown option: $1" >&2
      usage
      ;;
  esac
done

# Validate required argument
if [[ -z "$PROJECT" ]]; then
  echo "Error: --project is required" >&2
  echo "" >&2
  usage
fi

# Check project matches expected
if [[ "$PROJECT" != "$EXPECTED_PROJECT" ]] && [[ -z "$ALLOW_OTHER" ]]; then
  echo "Error: Project '$PROJECT' does not match expected project '$EXPECTED_PROJECT'" >&2
  echo "If you really want to deploy to '$PROJECT', pass --allow-other-project" >&2
  exit 1
fi

# Always run from repo root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$REPO_ROOT"

# Check required files exist
if [[ ! -f firebase.json ]]; then
  echo "Error: firebase.json not found in repo root" >&2
  exit 1
fi

if [[ ! -f firestore.rules ]]; then
  echo "Error: firestore.rules not found in repo root" >&2
  exit 1
fi

if [[ ! -f firestore.indexes.json ]]; then
  echo "Error: firestore.indexes.json not found in repo root" >&2
  exit 1
fi

# Check for firebase CLI
FIREBASE_CMD=""
if command -v firebase &> /dev/null; then
  FIREBASE_CMD="firebase"
elif command -v npx &> /dev/null; then
  echo "Using npx firebase-tools@latest (firebase CLI not found in PATH)" >&2
  FIREBASE_CMD="npx -y firebase-tools@latest"
else
  echo "Error: Neither 'firebase' CLI nor 'npx' is available" >&2
  exit 1
fi

# Map --only flag
DEPLOY_TARGET=""
case "$WHAT" in
  rules)
    DEPLOY_TARGET="firestore:rules"
    ;;
  indexes)
    DEPLOY_TARGET="firestore:indexes"
    ;;
  all)
    DEPLOY_TARGET="firestore"
    ;;
esac

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎮 Safe Firestore Deploy"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Get logged-in account
echo "👤 Logged-in Firebase account:"
$FIREBASE_CMD login:list 2>/dev/null | grep -E '^\s*\w+@' || echo "  (unable to retrieve - ensure you're logged in with 'firebase login')"
echo ""

# Get project info from firebase projects:list
echo "🔍 Target Firebase project:"
echo "  Project ID: $PROJECT"

# Try to get project display name and number
PROJECT_INFO=$($FIREBASE_CMD projects:list --filter "$PROJECT" 2>/dev/null | grep "$PROJECT" || echo "")
if [[ -n "$PROJECT_INFO" ]]; then
  # Extract display name and project number if available
  echo "  Details: $PROJECT_INFO"
else
  echo "  ⚠️  Warning: Project '$PROJECT' not found in 'firebase projects:list'" >&2
  echo "  Make sure you have access to this project and are logged in correctly." >&2
  exit 1
fi
echo ""

# Show what will be deployed
echo "📦 What will be deployed:"
case "$WHAT" in
  rules)
    echo "  ✓ Firestore security rules only"
    ;;
  indexes)
    echo "  ✓ Firestore indexes only"
    ;;
  all)
    echo "  ✓ Firestore security rules"
    echo "  ✓ Firestore indexes"
    ;;
esac
echo ""

# Show file hashes
echo "📄 File checksums (SHA-256):"
if [[ "$WHAT" =~ ^(rules|all)$ ]]; then
  RULES_HASH=$(shasum -a 256 firestore.rules | awk '{print $1}')
  echo "  firestore.rules:         $RULES_HASH"
fi
if [[ "$WHAT" =~ ^(indexes|all)$ ]]; then
  INDEXES_HASH=$(shasum -a 256 firestore.indexes.json | awk '{print $1}')
  echo "  firestore.indexes.json:  $INDEXES_HASH"
fi
echo ""

# Run dry-run
echo "🧪 Running dry-run..."
if ! $FIREBASE_CMD deploy --only "$DEPLOY_TARGET" --project "$PROJECT" --dry-run 2>&1; then
  echo "" >&2
  echo "❌ Dry-run failed. Aborting deployment." >&2
  exit 1
fi
echo "✓ Dry-run passed"
echo ""

# Confirmation prompt unless --yes
if [[ -z "$YES_FLAG" ]]; then
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo "⚠️  CONFIRMATION REQUIRED"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  echo ""
  echo "You are about to deploy Firestore $WHAT to:"
  echo "  → Project: $PROJECT"
  echo ""
  read -r -p "Type the project ID exactly to confirm: " CONFIRM
  echo ""
  
  if [[ "$CONFIRM" != "$PROJECT" ]]; then
    echo "❌ Confirmation failed. You typed: '$CONFIRM'" >&2
    echo "   Expected: '$PROJECT'" >&2
    echo "   Aborting deployment." >&2
    exit 1
  fi
  echo "✓ Confirmed"
  echo ""
fi

# Real deployment
echo "🚀 Deploying to Firebase project '$PROJECT'..."
echo ""

DEPLOY_OUTPUT=$(mktemp)
trap 'rm -f "$DEPLOY_OUTPUT"' EXIT

if ! $FIREBASE_CMD deploy --only "$DEPLOY_TARGET" --project "$PROJECT" --non-interactive 2>&1 | tee "$DEPLOY_OUTPUT"; then
  echo "" >&2
  echo "❌ Deployment failed" >&2
  exit 1
fi

# Verify the output mentions the target project
if ! grep -q "project '$PROJECT'" "$DEPLOY_OUTPUT" && ! grep -q "Deploying to '$PROJECT'" "$DEPLOY_OUTPUT"; then
  echo "" >&2
  echo "⚠️  WARNING: Deployment output does not mention project '$PROJECT'" >&2
  echo "   Review the output above carefully to ensure it deployed to the correct project." >&2
  echo "" >&2
  read -r -p "Does the output look correct? Type 'yes' to continue: " VERIFY
  if [[ "$VERIFY" != "yes" ]]; then
    echo "   Flagging deployment as potentially incorrect." >&2
    exit 1
  fi
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Deployment complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "🔗 Firebase Console URLs:"
if [[ "$WHAT" =~ ^(rules|all)$ ]]; then
  echo "  Rules:   https://console.firebase.google.com/project/$PROJECT/firestore/rules"
fi
if [[ "$WHAT" =~ ^(indexes|all)$ ]]; then
  echo "  Indexes: https://console.firebase.google.com/project/$PROJECT/firestore/indexes"
fi
echo ""
echo "Please verify the deployment in the Firebase Console."
echo ""
