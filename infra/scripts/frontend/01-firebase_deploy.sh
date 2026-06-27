#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../../.." && pwd)"
FRONTEND_DIR="${REPO_ROOT}/frontend"

# shellcheck disable=SC1091
source "${SCRIPT_DIR}/../gcp/configure_google_credentials.sh"
configure_google_credentials

FIREBASE_PROJECT="${FIREBASE_PROJECT:-salinlahi}"
APP_HOSTING_BACKEND="${APP_HOSTING_BACKEND:-salinlahi-frontend}"

cd "${FRONTEND_DIR}"

echo "Installing frontend dependencies..."
npm ci

echo "Building frontend..."
npm run build

if [[ -n "${FIREBASE_TOKEN:-}" ]]; then
  echo "ERROR: FIREBASE_TOKEN leaked into deploy step. Remove it from GitLab CI variables." >&2
  exit 1
fi

echo "Deploying ${APP_HOSTING_BACKEND} to Firebase App Hosting (project: ${FIREBASE_PROJECT})..."

DEPLOY_ARGS=(
  deploy
  --only "apphosting:${APP_HOSTING_BACKEND}"
  --project "${FIREBASE_PROJECT}"
  --non-interactive
)

echo "Authenticating Firebase deploy with GOOGLE_APPLICATION_CREDENTIALS=${GOOGLE_APPLICATION_CREDENTIALS}"
firebase "${DEPLOY_ARGS[@]}"

echo "Frontend deployed to Firebase App Hosting."
