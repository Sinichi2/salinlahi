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
: "${CLOUD_RUN_SERVICE:?}"
: "${ARTIFACT_REPO:?}"
: "${FRONTEND_ORIGIN:?}"

gcloud config set project "${GCP_PROJECT_ID}"

IMAGE="${GCP_REGION}-docker.pkg.dev/${GCP_PROJECT_ID}/${ARTIFACT_REPO}/${CLOUD_RUN_SERVICE}:latest"

GITLAB_CI_SERVICE_ACCOUNT="${GITLAB_CI_SERVICE_ACCOUNT:-gitlab-ci@${GCP_PROJECT_ID}.iam.gserviceaccount.com}"
CLOUD_BUILD_SERVICE_ACCOUNT="${GITLAB_CI_SERVICE_ACCOUNT#serviceAccount:}"
if [[ "${CLOUD_BUILD_SERVICE_ACCOUNT}" != projects/*/serviceAccounts/* ]]; then
  CLOUD_BUILD_SERVICE_ACCOUNT="projects/${GCP_PROJECT_ID}/serviceAccounts/${CLOUD_BUILD_SERVICE_ACCOUNT}"
fi

echo "Building image ${IMAGE}..."
echo "Cloud Build service account: ${CLOUD_BUILD_SERVICE_ACCOUNT}"
gcloud builds submit "${ROOT_DIR}/backend" \
  --config "${ROOT_DIR}/backend/cloudbuild.image.yaml" \
  --substitutions="_IMAGE=${IMAGE}" \
  --service-account="${CLOUD_BUILD_SERVICE_ACCOUNT}" \
  --region "${GCP_REGION}" \
  --project "${GCP_PROJECT_ID}"

echo "Deploying ${CLOUD_RUN_SERVICE} to Cloud Run..."

DEPLOY_SECRETS="SUPABASE_URL=SUPABASE_URL:latest,SUPABASE_ANON_KEY=SUPABASE_ANON_KEY:latest,SUPABASE_SERVICE_ROLE_KEY=SUPABASE_SERVICE_ROLE_KEY:latest"
for optional in GEMINI_API_KEY QDRANT_URL QDRANT_API_KEY RAG_EMBEDDING_MODEL; do
  if gcloud secrets describe "${optional}" --project "${GCP_PROJECT_ID}" >/dev/null 2>&1; then
    DEPLOY_SECRETS+=",${optional}=${optional}:latest"
  else
    echo "Note: Secret ${optional} not in Secret Manager — /faq/chat will fail until added."
  fi
done

gcloud run deploy "${CLOUD_RUN_SERVICE}" \
  --image "${IMAGE}" \
  --region "${GCP_REGION}" \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --memory 1Gi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --set-env-vars "FRONTEND_ORIGIN=${FRONTEND_ORIGIN},RAG_EMBEDDING_DEVICE=cpu" \
  --set-secrets "${DEPLOY_SECRETS}" \
  --project "${GCP_PROJECT_ID}"

SERVICE_URL="$(gcloud run services describe "${CLOUD_RUN_SERVICE}" \
  --region "${GCP_REGION}" \
  --format='value(status.url)')"

echo ""
echo "Deployed: ${SERVICE_URL}"
echo ""
echo "Next steps:"
echo "  1. Set VITE_API_SERVER_URL=${SERVICE_URL} in frontend/apphosting.yaml (BUILD)"
echo "  2. Redeploy the frontend (Firebase App Hosting)"
echo "  3. Add ${FRONTEND_ORIGIN} to Supabase Auth URL configuration"
echo "  4. curl ${SERVICE_URL}/health"
