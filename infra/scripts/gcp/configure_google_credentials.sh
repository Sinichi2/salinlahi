#!/usr/bin/env bash
# Configure Google service account auth for CI (source this file; do not run directly).

configure_google_credentials() {
  # Firebase CLI prefers FIREBASE_TOKEN over service account credentials.
  # Clear legacy CI tokens so deployments use GOOGLE_APPLICATION_CREDENTIALS.
  unset FIREBASE_TOKEN 2>/dev/null || true

  if [[ -z "${GOOGLE_APPLICATION_CREDENTIALS:-}" ]]; then
    echo "ERROR: GOOGLE_APPLICATION_CREDENTIALS is not set." >&2
    echo "GitLab: Settings → CI/CD → Variables → Type: File → Key: GOOGLE_APPLICATION_CREDENTIALS" >&2
    exit 1
  fi

  if [[ ! -f "${GOOGLE_APPLICATION_CREDENTIALS}" ]]; then
    echo "ERROR: GOOGLE_APPLICATION_CREDENTIALS is not a readable file: ${GOOGLE_APPLICATION_CREDENTIALS}" >&2
    exit 1
  fi

  if ! grep -q '"type"[[:space:]]*:[[:space:]]*"service_account"' "${GOOGLE_APPLICATION_CREDENTIALS}"; then
    echo "ERROR: ${GOOGLE_APPLICATION_CREDENTIALS} does not look like a service account JSON." >&2
    exit 1
  fi

  export GOOGLE_APPLICATION_CREDENTIALS
  export CLOUDSDK_AUTH_CREDENTIAL_FILE_OVERRIDE="${GOOGLE_APPLICATION_CREDENTIALS}"

  if command -v gcloud >/dev/null 2>&1; then
    gcloud auth activate-service-account --key-file="${GOOGLE_APPLICATION_CREDENTIALS}" --quiet
    local project="${GCP_PROJECT_ID:-${GOOGLE_PROJECT_ID:-${FIREBASE_PROJECT:-}}}"
    if [[ -n "${project}" ]]; then
      gcloud config set project "${project}" --quiet
    fi
  fi

  echo "Google service account credentials configured."
}
