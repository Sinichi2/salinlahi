#!/usr/bin/env bash
set -euo pipefail

# Writes backend/.env.prod.backend from GitLab CI/CD variables for deploy scripts.
# Supabase values are only needed if you run 00-setup_gcp.sh from CI; deploy uses Secret Manager.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "${SCRIPT_DIR}/lib.sh"

ROOT_DIR="$(backend_root_dir)"
ENV_FILE="${ROOT_DIR}/backend/.env.prod.backend"

GCP_PROJECT_ID="${GCP_PROJECT_ID:-${GOOGLE_PROJECT_ID:-salinlahi}}"
GCP_REGION="${GCP_REGION:-asia-southeast1}"
CLOUD_RUN_SERVICE="${CLOUD_RUN_SERVICE:-salinlahi-api}"
ARTIFACT_REPO="${ARTIFACT_REPO:-salinlahi-services}"
FRONTEND_ORIGIN="${FRONTEND_ORIGIN:-https://salinlahi-frontend--salinlahi.asia-southeast1.hosted.app}"

cat > "${ENV_FILE}" <<EOF
GCP_PROJECT_ID=${GCP_PROJECT_ID}
GCP_REGION=${GCP_REGION}
CLOUD_RUN_SERVICE=${CLOUD_RUN_SERVICE}
ARTIFACT_REPO=${ARTIFACT_REPO}
FRONTEND_ORIGIN=${FRONTEND_ORIGIN}
SUPABASE_URL=${SUPABASE_URL:-}
SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY:-${SUPABASE_KEY:-}}
SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY:-${SUPABASE_SERVICE_ROLE:-}}
GITLAB_CI_SERVICE_ACCOUNT=${GITLAB_CI_SERVICE_ACCOUNT:-gitlab-ci@${GCP_PROJECT_ID}.iam.gserviceaccount.com}
EOF

echo "Wrote ${ENV_FILE} for CI deploy."
