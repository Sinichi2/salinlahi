# Deploy Salinlahi API to Google Cloud Run

Target frontend: [salinlahi-frontend (App Hosting)](https://salinlahi-frontend--salinlahi.asia-southeast1.hosted.app/)

Firebase project: `salinlahi` · Region: `asia-southeast1`

## Prerequisites

- [Google Cloud SDK](https://cloud.google.com/sdk/docs/install) (`gcloud`)
- Billing enabled on project `salinlahi`
- APIs enabled (setup script enables as needed):
  - Cloud Run
  - Cloud Build
  - Artifact Registry
  - Secret Manager

```bash
gcloud auth login
gcloud config set project salinlahi
```

## 1. Configure production env (local file, not committed)

Use either file (scripts prefer `.env.prod.backend`, fall back to `.env.dev.backend`):

```bash
cp backend/.env.prod.backend.example backend/.env.prod.backend
```

On Windows, save env files with **LF** line endings, or the scripts will strip CRLF automatically.

Required variables (aliases shown):

| Required | Alias accepted |
|----------|----------------|
| `GCP_PROJECT_ID` | `GOOGLE_PROJECT_ID` |
| `SUPABASE_ANON_KEY` | `SUPABASE_KEY` |
| `SUPABASE_SERVICE_ROLE_KEY` | `SUPABASE_SERVICE_ROLE` |
| `SUPABASE_URL` | — |

Defaults if omitted: `GCP_REGION=asia-southeast1`, `ARTIFACT_REPO=salinlahi-services`, `CLOUD_RUN_SERVICE=salinlahi-api`, and your App Hosting `FRONTEND_ORIGIN`.

## 2. One-time GCP setup (Artifact Registry + secrets)

From repo root:

```bash
bash infra/scripts/backend/00-setup_gcp.sh
```

## 2b. One-time IAM for GitLab CI (`gitlab-ci@salinlahi.iam.gserviceaccount.com`)

Run **once** with your own admin Google account (not the CI service account):

```bash
bash infra/scripts/backend/00-setup_gcp_iam.sh
```

This fixes `PERMISSION_DENIED: caller does not have permission to act as service account` during `gcloud builds submit`.

If you ran IAM manually, the missing piece is usually **Service Account User on the Cloud Build SA**, not only at project level:

```bash
PROJECT_NUMBER=$(gcloud projects describe salinlahi --format='value(projectNumber)')

gcloud iam service-accounts add-iam-policy-binding \
  "${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com" \
  --member="serviceAccount:gitlab-ci@salinlahi.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"
```

Also grant on the compute default SA:

```bash
gcloud iam service-accounts add-iam-policy-binding \
  "${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --member="serviceAccount:gitlab-ci@salinlahi.iam.gserviceaccount.com" \
  --role="roles/iam.serviceAccountUser"
```

## 3. Build and deploy

```bash
bash infra/scripts/backend/01-cloud_run_deploy.sh
```

The script prints your Cloud Run URL, e.g. `https://salinlahi-api-xxxxx.a.run.app`.

Verify:

```bash
curl https://YOUR-SERVICE-URL/health
# {"ok":true}
```

## 4. Point the frontend at the API

In `frontend/apphosting.yaml`, set the build-time variable:

```yaml
env:
  - variable: VITE_API_SERVER_URL
    value: https://YOUR-SERVICE-URL
    availability:
      - BUILD
```

Redeploy the frontend:

```bash
bash infra/scripts/frontend/01-firebase_deploy.sh
```

## 5. Supabase Auth URLs

In Supabase → **Authentication** → **URL configuration**:

- **Site URL:** `https://salinlahi-frontend--salinlahi.asia-southeast1.hosted.app`
- **Redirect URLs:** same URL (and `http://localhost:5173` for local dev)

## Manual deploy (without scripts)

```bash
gcloud builds submit backend --tag asia-southeast1-docker.pkg.dev/salinlahi/salinlahi-services/salinlahi-api:latest

gcloud run deploy salinlahi-api \
  --image asia-southeast1-docker.pkg.dev/salinlahi/salinlahi-services/salinlahi-api:latest \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars FRONTEND_ORIGIN=https://salinlahi-frontend--salinlahi.asia-southeast1.hosted.app \
  --set-secrets SUPABASE_URL=SUPABASE_URL:latest,SUPABASE_ANON_KEY=SUPABASE_ANON_KEY:latest,SUPABASE_SERVICE_ROLE_KEY=SUPABASE_SERVICE_ROLE_KEY:latest
```

## Updating secrets

```bash
printf '%s' 'new-value' | gcloud secrets versions add SUPABASE_URL --data-file=- 
```

Redeploy Cloud Run to pick up new secret versions (`:latest`).
