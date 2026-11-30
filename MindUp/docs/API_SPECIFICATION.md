
# MindUp - REST API Specification

## 1. API Overview

Backend: Laravel PHP

Format: JSON

Base URL:
`/api/v1`

Authentication:
Laravel Sanctum stateful session authentication. Business routes require
`auth:sanctum`, an active account and a verified email address.

## 2. API Conventions

Document existing conventions for:

- Authentication headers or cookies.
- Request validation.
- Success responses.
- Error responses.
- Pagination.
- Revision conflicts.
- Resource ownership.
- File upload.
- Private audio access.

Do not introduce new response formats
without reviewing existing API contracts.

## 3. HTTP Status Codes

Document actual usage in the implementation.

Common HTTP status codes:

- 200: OK
- 201: Created
- 204: No Content
- 400: Bad Request
- 401: Unauthenticated
- 403: Forbidden
- 404: Not Found
- 409: Conflict
- 422: Validation Error
- 429: Too Many Requests
- 500: Internal Server Error

## 4. API Modules

Audit date: 2026-11-30. Routes below are registered in `routes/api.php`.
Implementation status does not imply automated business-test coverage.

### 4.1 Authentication

| Method | Path | Status |
|---|---|---|
| POST | `/auth/register` | VERIFIED |
| POST | `/auth/login` | VERIFIED |
| POST | `/auth/logout` | VERIFIED |
| GET | `/auth/me` | VERIFIED |
| POST | `/auth/email/verification-notification` | VERIFIED |
| GET | `/auth/email/verify/{id}/{hash}` | VERIFIED |
| POST | `/auth/forgot-password` | VERIFIED |
| POST | `/auth/reset-password` | VERIFIED |

### 4.2 User Management

- `GET /auth/me` returns the current account.
- `PATCH /auth/me` updates `full_name` and email under the approved rules.
- `PUT /auth/password` changes the password and revokes other sessions while
  preserving the current session.

### 4.3 Practice Content

| Method | Path | Status |
|---|---|---|
| GET | `/practice-contents` | VERIFIED |
| GET | `/practice-contents/random` | VERIFIED |
| GET | `/practice-contents/{id}` | VERIFIED |
| GET | `/my/practice-contents` | VERIFIED |
| POST | `/my/practice-contents` | VERIFIED |
| GET | `/my/practice-contents/{id}` | VERIFIED |
| PATCH | `/my/practice-contents/{id}` | VERIFIED |
| PATCH | `/my/practice-contents/{id}/status` | VERIFIED |

Shared-content administration is available under `/admin/practice-contents`.

Practice-content responses include a safe `creator` object containing only
`id` and `full_name`. The existing scalar `created_by` field remains in admin
responses for backward compatibility.

### 4.4 Practice Session

| Method | Path | Status |
|---|---|---|
| POST | `/practice-sessions` | VERIFIED |
| GET | `/practice-sessions/{id}` | VERIFIED |
| PATCH | `/practice-sessions/{id}` | VERIFIED |
| POST | `/practice-sessions/{id}/complete` | VERIFIED |
| DELETE | `/practice-sessions/{id}` | VERIFIED |
| GET | `/practice-sessions` | VERIFIED |

### 4.5 Argument

- Current argument retrieval is embedded in the session detail response.
- Argument update and version creation are embedded in
  `PATCH /practice-sessions/{id}`.
- Both behaviors are implemented but lack automated verification.
- Embedded argument responses include a safe `creator` object containing only
  the owning user's `id` and `full_name`; account and authentication data are
  not exposed.

### 4.6 Audio Recording

| Method | Path | Status |
|---|---|---|
| POST | `/practice-sessions/{sessionId}/audio-recordings` | VERIFIED |
| GET | `/practice-sessions/{sessionId}/audio-recordings/{recordingId}/file` | VERIFIED |

Selection and deselection use `current_recording_id` in the session update
payload. Files use the private local disk and retrieval applies ownership
scoping plus `private, no-store` response caching.

### 4.7 Note Management

| Method | Path | Status |
|---|---|---|
| GET | `/practice-sessions/{sessionId}/notes` | VERIFIED |
| POST | `/practice-sessions/{sessionId}/notes` | VERIFIED |
| PATCH | `/practice-sessions/{sessionId}/notes/{noteId}` | VERIFIED |
| DELETE | `/practice-sessions/{sessionId}/notes/{noteId}` | VERIFIED |

Mutations are owner-scoped, revision-protected and remain available for
completed sessions without changing their lifecycle timestamps.

### 4.8 Reference Source

| Method | Path | Status |
|---|---|---|
| GET | `/practice-sessions/{sessionId}/reference-sources` | VERIFIED |
| POST | `/practice-sessions/{sessionId}/reference-sources` | VERIFIED |
| PATCH | `/practice-sessions/{sessionId}/reference-sources/{sourceId}` | VERIFIED |
| DELETE | `/practice-sessions/{sessionId}/reference-sources/{sourceId}` | VERIFIED |

Mutations are owner-scoped, revision-protected and validate nested session
membership.

### 4.9 AI Integration

Audio transcription and version-scoped AI feedback are implemented with the
Gemini Developer API and database queues.

| Method | Path | Status |
|---|---|---|
| POST | `/practice-sessions/{sessionId}/audio-recordings/{recordingId}/transcription` | VERIFIED |
| GET | `/practice-sessions/{sessionId}/audio-recordings/{recordingId}/transcription` | VERIFIED |

Both endpoints require `auth:sanctum`, an active verified account and nested
owner scoping. POST accepts no audio or storage path. A new or active request
returns 202, a previously completed result returns 200, and GET returns 200.
The resource exposes `transcription_status`, `transcript`, safe
`transcription_error`, `requested_at`, `started_at` and `finished_at`; it does
not expose the private storage path or provider payload. Processing is queued
on `transcription`. Automated tests mock Gemini and therefore do not constitute
a live-provider verification. A separate manual environment check completed a
private WebM transcription successfully after PHP CA trust was configured.
Configuration/authentication failures do not trigger blind job retries, but a
user may submit a new attempt after an administrator corrects the provider setup.

AI feedback contract (BE-013):

| Method | Path | Status |
|---|---|---|
| POST | `/practice-sessions/{sessionId}/versions/{versionId}/ai-feedback` | VERIFIED |
| GET | `/practice-sessions/{sessionId}/versions/{versionId}/ai-feedback` | VERIFIED |

Both routes require an active verified Sanctum session and nested owner
scoping. POST accepts no client-provided argument text. The backend snapshots
`body_snapshot`, or the completed transcript of the version's audio recording
when no text exists. A new/active request returns 202; a completed request
returns 200 without another provider call. GET returns the persisted state.
The completed response contains exactly three Vietnamese exploratory questions.
It must not score, praise, criticize, rewrite or continue the argument.
Automated tests mock Gemini; a separate live check with synthetic input verified
the structured three-question response without using user data.

### 4.10 Administration

All routes below require `auth:sanctum`, an active verified account and the
admin role.

| Method | Path | Status |
|---|---|---|
| GET | `/admin/users` | VERIFIED |
| GET | `/admin/users/{userId}` | VERIFIED |
| PATCH | `/admin/users/{userId}/status` | VERIFIED |
| GET | `/admin/practice-contents` | VERIFIED |
| GET | `/admin/practice-contents/{contentId}` | VERIFIED |
| POST | `/admin/practice-contents` | VERIFIED |
| PATCH | `/admin/practice-contents/{contentId}` | VERIFIED |
| PATCH | `/admin/practice-contents/{contentId}/status` | VERIFIED |

### 4.11 Argument Versions

| Method | Path | Status |
|---|---|---|
| GET | `/practice-sessions/{sessionId}/versions` | VERIFIED |
| GET | `/practice-sessions/{sessionId}/versions/{versionId}` | VERIFIED |

Both queries scope the session to the authenticated owner. Listing is
paginated and ordered by descending version number. Version responses expose
the same safe `creator` shape (`id`, `full_name`) as the current argument.

## 5.1 Verified Conventions

- JSON resources use Laravel's `data` envelope; paginated resources also
  expose Laravel pagination `links` and `meta`.
- Validation failures use Laravel's 422 JSON error response.
- Ownership lookups are scoped by authenticated user and generally return
  404 for inaccessible resources.
- Revision conflicts use HTTP 409 via `abort(409, ...)`.
- Creation endpoints return 201; deletion returns 204.
- Audio upload is multipart form data, limited to 25 MiB and validated by
  MIME type plus server-side file inspection.
- Business modules have feature-test and cross-module integration evidence on
  isolated PostgreSQL. The verified code milestone is `160d41e`.
- Laravel HTTP tests disable CSRF validation. Sanctum's browser-level
  `/sanctum/csrf-cookie` exchange must be verified manually with HTTP/Postman;
  successful feature tests are not treated as CSRF evidence.
- Deployment and queue operating requirements are documented in
  `docs/BACKEND_DEPLOYMENT.md`.

## 5. Endpoint Documentation Template

### Endpoint Name

Status: UNVERIFIED

Method:
Actual HTTP method.

Path:
Actual route URI.

Controller:
Actual controller and method.

Authentication:
Actual middleware.

Authorization:
Actual permission and ownership rules.

Path Parameters:
Document name, type and constraints.

Query Parameters:
Document pagination and filters.

Request Body:
Actual JSON or multipart schema.

Validation:
Rules from implementation.

Success Response:
Actual HTTP status and response schema.

Error Responses:
Actual status codes and error payloads.

Business Rules:
Relevant business constraints.

Automated Tests:
Actual test file and test methods.

## 6. Synchronization Rules

- Routes must be extracted from actual route files
  and php artisan route:list.
- Request fields must match validation rules.
- Responses must match controllers and resources.
- Authentication must match middleware.
- Error codes must match actual implementation.
- Do not document an endpoint as implemented
  unless verified from source code.
- Update documentation whenever an API changes.
