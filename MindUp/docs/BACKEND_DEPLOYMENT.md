# MindUp Backend Deployment and Operations

## 1. Runtime requirements

- PHP 8.3 or later with PostgreSQL, cURL, OpenSSL, fileinfo and mbstring extensions.
- PostgreSQL database and a least-privilege application role.
- Composer dependencies installed from the lock file.
- FFmpeg and ffprobe available through `PATH` or configured absolute paths.
- A writable private `storage/` directory. Audio must not be served as public files.
- A trusted CA bundle configured for PHP cURL/OpenSSL when the operating system does not provide one.

## 2. Environment configuration

Copy `.env.example` to `.env` and set environment-specific values. Never commit
`.env`, API keys, database passwords, session cookies, logs or recordings.

Required production decisions include:

- `APP_ENV=production`, `APP_DEBUG=false`, a generated `APP_KEY` and canonical `APP_URL`.
- PostgreSQL `DB_*` values.
- `SESSION_DOMAIN`, `SESSION_SECURE_COOKIE=true`, `SESSION_SAME_SITE` and
  `SANCTUM_STATEFUL_DOMAINS` matching the deployed SPA/API topology.
- `QUEUE_CONNECTION=database` and `DB_QUEUE_RETRY_AFTER=210` or greater.
- Mail transport for verification and password-reset messages.
- `FFPROBE_BINARY` and `FFMPEG_BINARY`.
- `GEMINI_API_KEY` and `GEMINI_MODEL` when transcription is enabled.

For Windows PHP installations, verify `curl.cainfo` and `openssl.cafile` in
the loaded `php.ini`. Keep TLS verification enabled.

## 3. Deployment commands

Run from the backend directory:

```bash
composer install --no-dev --prefer-dist --optimize-autoloader
php artisan migrate --force
php artisan storage:link
php artisan optimize
php artisan queue:restart
```

`storage:link` is for ordinary Laravel public assets only. MindUp audio remains
on the private local disk and is retrieved exclusively through its authorized API.

Do not run `migrate:fresh`, `db:wipe`, destructive migrations or test commands
against development/production databases.

## 4. Queue workers

Run workers under a process supervisor that restarts them after deployment:

```bash
php artisan queue:work database --queue=transcription --tries=3 --timeout=150
php artisan queue:work database --queue=file-cleanup --tries=3 --timeout=120
```

The database queue must use the same database connection as the application so
transactional dispatch remains atomic. `DB_QUEUE_RETRY_AFTER` must stay above
the longest worker timeout with operational margin.

Operational checks:

```bash
php artisan queue:failed
php artisan migrate:status
php artisan route:list --path=api
```

Investigate failed jobs before retrying them. Do not print Gemini credentials,
raw provider payloads, transcripts or internal audio paths into logs.

## 5. Release verification

Before release:

```bash
composer validate --no-check-publish
php artisan test
php vendor/bin/pint --test
```

Automated tests must use the isolated `mindup_testing` PostgreSQL database.
They mock Gemini and do not prove live-provider connectivity.

Minimum HTTP smoke test:

1. Request `/sanctum/csrf-cookie`, retain cookies and send the decoded XSRF
   cookie through `X-XSRF-TOKEN` on state-changing requests.
2. Register/login, verify email, read and update the current profile.
3. List content, create a session, save an argument, add a note/reference and complete it.
4. Upload and privately retrieve an audio recording as its owner; verify another user receives 404.
5. Request transcription and poll its status while the transcription worker is running.
6. Verify a regular user receives 403 for admin APIs and an admin can list users/shared content.
7. Lock a test user and confirm existing sessions are revoked.

## 6. Current limitations

- BE-013 AI Feedback is not implemented and remains blocked pending an approved contract.
- Laravel feature tests do not constitute a browser-level CSRF test; perform the cookie flow above.
- The verified live Gemini transcription is a manual environment check, not part of the automated suite.
