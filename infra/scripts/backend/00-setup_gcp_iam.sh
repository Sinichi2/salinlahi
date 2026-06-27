#!/usr/bin/env bash
# One-time IAM for GitLab CI service account (run with your user admin account, not CI).
set -euo pipefail

PROJECT_ID="${GCP_PROJECT_ID:-salinlahi}"
GITLAB_SA="${GITLAB_CI_SERVICE_ACCOUNT:-gitlab-ci@${PROJECT_ID}.iam.gserviceaccount.com}"

gcloud config set project "${PROJECT_ID}"

echo "Enabling required APIs (creates default service accounts where applicable)..."
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  compute.googleapis.com \
  --project "${PROJECT_ID}"

PROJECT_NUMBER="$(gcloud projects describe "${PROJECT_ID}" --format='value(projectNumber)')"
CLOUDBUILD_SA="${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com"
COMPUTE_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"

echo "Project: ${PROJECT_ID} (${PROJECT_NUMBER})"
echo "GitLab CI SA: ${GITLAB_SA}"
echo "Cloud Build SA: ${CLOUDBUILD_SA}"
echo "Compute SA: ${COMPUTE_SA}"

bind_project_role() {
  local role="$1"
  echo "Binding project role ${role}..."
  gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
    --member="serviceAccount:${GITLAB_SA}" \
    --role="${role}" \
    --condition=None \
    --quiet >/dev/null
}

bind_sa_user() {
  local sa="$1"
  echo "Granting actAs on ${sa}..."
  gcloud iam service-accounts add-iam-policy-binding "${sa}" \
    --member="serviceAccount:${GITLAB_SA}" \
    --role="roles/iam.serviceAccountUser" \
    --condition=None \
    --quiet >/dev/null
}

sa_exists() {
  local sa="$1"
  gcloud iam service-accounts describe "${sa}" --project="${PROJECT_ID}" >/dev/null 2>&1
}

bind_sa_user_if_exists() {
  local sa="$1"
  if sa_exists "${sa}"; then
    bind_sa_user "${sa}"
  else
    echo "Skipping ${sa} (service account does not exist in this project)."
  fi
}

# Submit builds, deploy Run, push images, read secrets for deploy
bind_project_role roles/cloudbuild.builds.editor
# Required when gcloud builds submit uses this service account as the build runtime identity.
bind_project_role roles/cloudbuild.builds.builder
bind_project_role roles/run.admin
bind_project_role roles/artifactregistry.writer
bind_project_role roles/secretmanager.secretAccessor
bind_project_role roles/logging.logWriter

# Builds use gitlab-ci as the runtime identity; gitlab-ci must act as itself.
bind_sa_user_if_exists "${GITLAB_SA}"

# Cloud Run runtime SA (secrets + optional legacy Cloud Build paths)
bind_sa_user_if_exists "${COMPUTE_SA}"

# Legacy default Cloud Build SA (not created on all new projects)
bind_sa_user_if_exists "${CLOUDBUILD_SA}"

echo ""
echo "IAM setup complete for ${GITLAB_SA}."
echo "Re-run the GitLab deploy_backend job."
