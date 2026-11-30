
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
| POST | `/auth/register` | IMPLEMENTED, UNVERIFIED |
| POST | `/auth/login` | IMPLEMENTED, UNVERIFIED |
| POST | `/auth/logout` | IMPLEMENTED, UNVERIFIED |
| GET | `/auth/me` | IMPLEMENTED, UNVERIFIED |
| POST | `/auth/email/verification-notification` | IMPLEMENTED, UNVERIFIED |
| GET | `/auth/email/verify/{id}/{hash}` | IMPLEMENTED, UNVERIFIED |
| POST | `/auth/forgot-password` | IMPLEMENTED, UNVERIFIED |
| POST | `/auth/reset-password` | IMPLEMENTED, UNVERIFIED |

### 4.2 User Management

- Current account data is returned by `GET /auth/me`.
- Dedicated profile update and authenticated password-change APIs are missing.

### 4.3 Practice Content

| Method | Path | Status |
|---|---|---|
| GET | `/practice-contents` | IMPLEMENTED, UNVERIFIED |
| GET | `/practice-contents/random` | IMPLEMENTED, UNVERIFIED |
| GET | `/practice-contents/{id}` | IMPLEMENTED, UNVERIFIED |
| GET | `/my/practice-contents` | IMPLEMENTED, UNVERIFIED |
| POST | `/my/practice-contents` | IMPLEMENTED, UNVERIFIED; route duplicated in source |
| GET | `/my/practice-contents/{id}` | IMPLEMENTED, UNVERIFIED |
| PATCH | `/my/practice-contents/{id}` | IMPLEMENTED, UNVERIFIED |
| PATCH | `/my/practice-contents/{id}/status` | IMPLEMENTED, UNVERIFIED |

Shared-content administration is missing.

Practice-content responses include a safe `creator` object containing only
`id` and `full_name`. The existing scalar `created_by` field remains in admin
responses for backward compatibility.

### 4.4 Practice Session

| Method | Path | Status |
|---|---|---|
| POST | `/practice-sessions` | IMPLEMENTED, UNVERIFIED |
| GET | `/practice-sessions/{id}` | IMPLEMENTED, UNVERIFIED |
| PATCH | `/practice-sessions/{id}` | IMPLEMENTED, UNVERIFIED |
| POST | `/practice-sessions/{id}/complete` | IMPLEMENTED, UNVERIFIED |
| DELETE | `/practice-sessions/{id}` | IMPLEMENTED, UNVERIFIED |
| GET | `/practice-sessions` | IMPLEMENTED, UNVERIFIED |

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
| POST | `/practice-sessions/{sessionId}/audio-recordings` | IMPLEMENTED, UNVERIFIED |
| GET | `/practice-sessions/{sessionId}/audio-recordings/{recordingId}/file` | IMPLEMENTED, UNVERIFIED |

Selection and deselection use `current_recording_id` in the session update
payload. Files use the private local disk and retrieval applies ownership
scoping plus `private, no-store` response caching.

### 4.7 Note Management

No standalone routes exist. Notes are currently synchronized as a complete
collection through `PATCH /practice-sessions/{id}`. This does not satisfy the
approved standalone CRUD requirement.

### 4.8 Reference Source

No standalone routes exist. Reference sources are currently synchronized as
a complete collection through `PATCH /practice-sessions/{id}`. This does not
satisfy the approved standalone CRUD requirement.

### 4.9 AI Integration

No transcription or AI feedback routes exist. Database models/columns exist,
but providers and integration designs still require approval.

### 4.10 Administration

No administration routes exist.

### 4.11 Argument Versions

| Method | Path | Status |
|---|---|---|
| GET | `/practice-sessions/{sessionId}/versions` | IMPLEMENTED, UNVERIFIED |
| GET | `/practice-sessions/{sessionId}/versions/{versionId}` | IMPLEMENTED, UNVERIFIED |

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
- No business endpoint currently has automated feature-test evidence.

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
