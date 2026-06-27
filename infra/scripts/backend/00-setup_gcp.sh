#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck disable=SC1091
source "${SCRIPT_DIR}/lib.sh"

ROOT_DIR="$(backend_root_dir)"
ENV_FILE="$(resolve_backend_env_file "${ROOT_DIR}")"

load_backend_env "${ENV_FILE}"

: "${GCP_PROJECT_ID:?Set GCP_PROJECT_ID or GOOGLE_PROJECT_ID in ${ENV_FILE}}"
: "${GCP_REGION:?}"
: "${ARTIFACT_REPO:?}"
: "${SUPABASE_URL:?}"
: "${SUPABASE_ANON_KEY:?}"
: "${SUPABASE_SERVICE_ROLE_KEY:?}"

gcloud config set project "${GCP_PROJECT_ID}"

gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  --project "${GCP_PROJECT_ID}"

if ! gcloud artifacts repositories describe "${ARTIFACT_REPO}" \
  --location="${GCP_REGION}" >/dev/null 2>&1; then
  gcloud artifacts repositories create "${ARTIFACT_REPO}" \
    --repository-format=docker \
    --location="${GCP_REGION}" \
    --description="Salinlahi Cloud Run images"
fi

create_secret_if_missing() {
  local name="$1"
  local value="$2"
  if gcloud secrets describe "${name}" >/dev/null 2>&1; then
    echo "Secret ${name} already exists — skipping create"
  else
    printf '%s' "${value}" | gcloud secrets create "${name}" \
      --data-file=- \
      --replication-policy=automatic
  fi
}

create_secret_if_missing "SUPABASE_URL" "${SUPABASE_URL}"
create_secret_if_missing "SUPABASE_ANON_KEY" "${SUPABASE_ANON_KEY}"
create_secret_if_missing "SUPABASE_SERVICE_ROLE_KEY" "${SUPABASE_SERVICE_ROLE_KEY}"

for optional in GEMINI_API_KEY QDRANT_URL QDRANT_API_KEY RAG_EMBEDDING_MODEL; do
  value="${!optional:-}"
  if [[ -n "${value}" ]]; then
    create_secret_if_missing "${optional}" "${value}"
  fi
done

PROJECT_NUMBER="$(gcloud projects describe "${GCP_PROJECT_ID}" --format='value(projectNumber)')"
RUN_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

for secret in SUPABASE_URL SUPABASE_ANON_KEY SUPABASE_SERVICE_ROLE_KEY GEMINI_API_KEY QDRANT_URL QDRANT_API_KEY RAG_EMBEDDING_MODEL; do
  if gcloud secrets describe "${secret}" >/dev/null 2>&1; then
    gcloud secrets add-iam-policy-binding "${secret}" \
      --member="serviceAccount:${RUN_SA}" \
      --role="roles/secretmanager.secretAccessor" \
      --quiet
  fi
done

echo "GCP project, Artifact Registry, and secrets are ready."
