# backend

To install dependencies:

```bash
bun install
```

Copy `.env.dev.backend.example` to `.env.dev.backend` and fill in:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY` (server only — not used in the frontend)
- `SUPABASE_SERVICE_ROLE_KEY` (server only — never expose in the frontend)

```bash
cp .env.dev.backend.example .env.dev.backend
```

Run the API server (loads `.env.dev.backend` automatically):

```bash
bun run dev
```

Auth endpoints:
- `POST /auth/signup` — email/password registration + profile metadata
- `POST /auth/signin` — email or phone + password
- `GET /auth/google` — Google OAuth start URL (redirect the browser to the returned `url`)
- `GET /auth/session` — verify session (`Authorization: Bearer <access_token>`)
- `GET /health` — health check

The frontend only calls this API and stores the returned session locally. Supabase keys stay on the backend.

Apply `../supabase/schema.sql` in the Supabase SQL editor before testing signup.

Seed the demo account (creates auth user, profile, points, and quest progress):

```bash
bun run seed:demo
```

Demo login (also on the sign-in screen):

- Email: `demo@salinlahi.app`
- Password: `SalinlahiDemo2026!`

To refresh quest progress in SQL only, run `../supabase/seed-demo.sql` after the demo user exists.

Add `http://localhost:5173` and your production App Hosting URL to Supabase → Authentication → URL configuration for Google OAuth.

## Production (Google Cloud Run)

See [DEPLOY_CLOUD_RUN.md](./DEPLOY_CLOUD_RUN.md) for deploying the API to Cloud Run and connecting it to [App Hosting](https://salinlahi-frontend--salinlahi.asia-southeast1.hosted.app/).
