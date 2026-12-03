# MindUp staging configuration

Staging must use HTTPS and an isolated PostgreSQL database. Never copy local,
testing or production secrets into committed files.

## Recommended hostnames

- Frontend: `https://staging.mindup.example`
- Backend: `https://api.staging.mindup.example`

Both applications should stay under the same registrable domain so Sanctum
cookie authentication can use `SameSite=Lax` safely.

## Frontend environment

Set this value at build time:

```dotenv
NEXT_PUBLIC_API_URL=https://api.staging.mindup.example
```

Rebuild the Next.js application whenever this value changes. It is public
configuration; never add backend secrets or Gemini keys to `NEXT_PUBLIC_*`.

## Backend environment

Use values equivalent to the following, with secrets supplied by the hosting
platform:

```dotenv
APP_ENV=staging
APP_DEBUG=false
APP_URL=https://api.staging.mindup.example
FRONTEND_URL=https://staging.mindup.example

SESSION_DRIVER=database
SESSION_DOMAIN=.staging.mindup.example
SESSION_SECURE_COOKIE=true
SESSION_HTTP_ONLY=true
SESSION_SAME_SITE=lax
SANCTUM_STATEFUL_DOMAINS=staging.mindup.example

QUEUE_CONNECTION=database
FILESYSTEM_DISK=local
API_DOCUMENTATION_ENABLED=false
```

Configure isolated PostgreSQL, mail, cache, queue and Gemini values separately.
`SANCTUM_STATEFUL_DOMAINS` contains hostnames (and a port only when needed), not
URL schemes. `FRONTEND_URL` is the exact allowed CORS origin and must not use a
wildcard when credentials are enabled.

## Deploy and smoke-test checklist

1. Run `php artisan migrate --force` against the staging database only.
2. Run `php artisan config:cache`, `php artisan route:cache` and restart PHP.
3. Start a supervised queue worker for
   `transcription,ai-feedback,file-cleanup,default` and keep its retry/timeout
   configuration aligned with the backend settings.
4. Keep `storage/app/private` outside the public web root and on persistent
   storage. Verify upload, Range playback and deletion jobs.
5. Build the frontend with `npm ci && npm run build`, then run `npm run start`
   behind HTTPS.
6. Check `GET /up`, CSRF initialization, login, `/api/v1/auth/me`, page reload,
   logout, verification/reset email links and session rotation.
7. Smoke-test content selection, practice save/revision conflict, history,
   admin authorization, audio upload/transcription and AI queue states.
8. Verify mail delivery, worker supervision, PostgreSQL backup/restore and log
   redaction before promoting the same release to production.

If frontend and backend must use unrelated top-level domains, do not copy this
cookie setup blindly. Review `SameSite=None; Secure`, browser third-party-cookie
restrictions and CSRF/CORS behavior as a separate architecture decision.
