#!/usr/bin/env bash
# Shared helpers for backend deploy scripts (source this file; do not run directly)

_LIB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DEPLOY_ROOT="$(cd "${_LIB_DIR}/../../.." && pwd)"

backend_root_dir() {
  echo "${BACKEND_DEPLOY_ROOT}"
}

# Load dotenv files on Linux/WSL even when they use Windows CRLF line endings.
load_backend_env() {
  local env_file="$1"

  if [[ ! -f "${env_file}" ]]; then
    echo "Env file not found: ${env_file}"
    return 1
  fi

  set -a
  # shellcheck disable=SC1090
  source <(sed 's/\r$//' "${env_file}")
  set +a

  # Support legacy / alternate names in local env files
  GCP_PROJECT_ID="${GCP_PROJECT_ID:-${GOOGLE_PROJECT_ID:-}}"
  SUPABASE_ANON_KEY="${SUPABASE_ANON_KEY:-${SUPABASE_KEY:-}}"
  SUPABASE_SERVICE_ROLE_KEY="${SUPABASE_SERVICE_ROLE_KEY:-${SUPABASE_SERVICE_ROLE:-}}"
  GITLAB_CI_SERVICE_ACCOUNT="${GITLAB_CI_SERVICE_ACCOUNT:-gitlab-ci@${GCP_PROJECT_ID}.iam.gserviceaccount.com}"

  # Sensible defaults for Cloud Run deploy
  GCP_REGION="${GCP_REGION:-asia-southeast1}"
  ARTIFACT_REPO="${ARTIFACT_REPO:-salinlahi-services}"
  CLOUD_RUN_SERVICE="${CLOUD_RUN_SERVICE:-salinlahi-api}"
  FRONTEND_ORIGIN="${FRONTEND_ORIGIN:-https://salinlahi-frontend--salinlahi.asia-southeast1.hosted.app}"
}

resolve_backend_env_file() {
  local root="$1"
  local prod="${root}/backend/.env.prod.backend"
  local dev="${root}/backend/.env.dev.backend"

  if [[ -f "${prod}" ]]; then
    echo "${prod}"
    return 0
  fi

  if [[ -f "${dev}" ]]; then
    echo "Using ${dev} (create backend/.env.prod.backend for production-only settings)" >&2
    echo "${dev}"
    return 0
  fi

  echo "Create backend/.env.prod.backend from backend/.env.prod.backend.example" >&2
  return 1
}
