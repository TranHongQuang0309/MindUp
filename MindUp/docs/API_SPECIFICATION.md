
# MindUp API Documentation

## 1. Nguồn hợp đồng API

Đặc tả [OpenAPI 3.0.3](./openapi.yaml) là nguồn tài liệu máy đọc duy nhất cho
Backend MindUp. Swagger UI đọc trực tiếp tệp này; repository không duy trì một
bộ PHP annotations song song.

- Swagger UI: `/api/documentation`
- OpenAPI YAML: `/api/documentation/openapi.yaml`
- Base API: `/api/v1`
- Format: JSON; riêng audio file trả binary.
- Authentication: Laravel Sanctum stateful cookie/session.

Danh sách module bên dưới chỉ là bản tóm tắt để định hướng. Method, validation,
request/response schema, status code và ví dụ chính xác nằm trong OpenAPI.

## 2. Khởi chạy Swagger UI

Từ thư mục `backend`:

```bash
npm install
npm run build
php artisan serve
```

Mở `http://localhost:8000/api/documentation`. Documentation mặc định bật ở
local/testing và tắt ở môi trường khác. Cấu hình tùy chọn:

```dotenv
API_DOCUMENTATION_ENABLED=true
```

Ở môi trường không phải local/testing, khi được bật, cả UI lẫn YAML luôn chỉ
cho phiên admin active, verified truy cập.

### Sanctum cookie và CSRF

MindUp không dùng Bearer/JWT. Cookie phiên mặc định hiện tại là
`mindup-session`, có thể đổi bằng `SESSION_COOKIE`.

1. Gọi `GET /sanctum/csrf-cookie`.
2. Gọi `POST /api/v1/auth/login`.
3. Thử API bảo vệ trong cùng cửa sổ Swagger.
4. Gọi `POST /api/v1/auth/logout`.
5. Gọi lại endpoint CSRF trước lần đăng nhập tiếp theo.

Swagger đọc cookie `XSRF-TOKEN` hiện tại, URL-decode và gắn header
`X-XSRF-TOKEN` cho POST/PUT/PATCH/DELETE cùng origin. UI không tự gán Cookie
hoặc Origin, không lưu token vào localStorage và không tự gửi lại mutation khi
gặp 419. Postman và trình duyệt dùng cookie jar riêng. Host/port đang mở Swagger
phải nằm trong `SANCTUM_STATEFUL_DOMAINS`.

## 3. HTTP Status Codes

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

Routes dưới đây được đăng ký trong `routes/api.php`. OpenAPI hiện đối chiếu đủ
60 method/path `/api/v1` từ `route:list`, đồng thời mô tả route CSRF của Sanctum.
Chủ ý loại trừ `/`, `/up`, UI/spec documentation và asset nội bộ.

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

Danh mục lựa chọn dùng chung:

| Method | Path | Status |
|---|---|---|
| GET | `/topics` | VERIFIED |
| GET | `/argument-structures` | VERIFIED |

Hai endpoint chỉ trả tài nguyên `active`. Nội dung luyện tập có thể gắn tối đa
10 chủ đề và một cấu trúc lập luận active. Danh sách và lựa chọn ngẫu nhiên hỗ
trợ lọc bằng mảng query `topic_ids[]`.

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
Its `search` query matches both title and description without distinguishing
letter case or Vietnamese diacritics; `status` is combined with search using AND.

Admin create/update requests for shared content follow the editorial quality
template: title 20–150 characters, description 100–600 characters, required
guidance without embedded URLs, 1–3 active topics and one active argument
structure. The interface displays the complete editorial checklist and sends
one `quality_confirmed=true` acknowledgement before create, update or restoring
an unavailable item. Personal-content validation remains unchanged.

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
| GET | `/practice-sessions/{sessionId}/audio-recordings` | VERIFIED |
| POST | `/practice-sessions/{sessionId}/audio-recordings` | VERIFIED |
| GET | `/practice-sessions/{sessionId}/audio-recordings/{recordingId}/file` | VERIFIED |

Selection and deselection use `current_recording_id` in the session update
payload. Files use the private local disk and retrieval applies ownership
scoping plus `private, no-store` response caching. The list response returns
all recordings of the session and `referenced_by_versions`, allowing the UI to
distinguish the current recording from recordings preserved by historical
argument versions. Upload alone does not create a version; selecting or
deselecting a recording through the session update does.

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
| GET | `/admin/topics` | VERIFIED |
| POST | `/admin/topics` | VERIFIED |
| GET | `/admin/topics/{topicId}` | VERIFIED |
| PATCH | `/admin/topics/{topicId}` | VERIFIED |
| PATCH | `/admin/topics/{topicId}/status` | VERIFIED |
| GET | `/admin/argument-structures` | VERIFIED |
| POST | `/admin/argument-structures` | VERIFIED |
| GET | `/admin/argument-structures/{structureId}` | VERIFIED |
| PATCH | `/admin/argument-structures/{structureId}` | VERIFIED |
| PATCH | `/admin/argument-structures/{structureId}/status` | VERIFIED |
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
  isolated PostgreSQL.
- Laravel HTTP tests disable CSRF validation. Sanctum's browser-level
  `/sanctum/csrf-cookie` exchange must be verified manually with HTTP/Postman;
  successful feature tests are not treated as CSRF evidence.
- Deployment and queue operating requirements are documented in
  `docs/BACKEND_DEPLOYMENT.md`.

## 5. Validate và cập nhật OpenAPI

Chạy từ `backend`:

```bash
npm run openapi:check
php artisan test tests/Feature/Documentation/ApiDocumentationTest.php
```

`openapi:check` chạy Redocly để kiểm tra syntax, schema và `$ref`, sau đó kiểm
tra operationId duy nhất và so sánh mọi method/path với `route:list`.

Khi API thay đổi:

1. Cập nhật route/controller/FormRequest/Resource và tests.
2. Cập nhật `docs/openapi.yaml` trong cùng thay đổi.
3. Chạy OpenAPI checks, targeted tests, full suite, Pint và Vite build.
4. Kiểm thử browser/Swagger thủ công cho cookie, CSRF, upload, audio Range hoặc
   queue khi contract liên quan các phần này.

BE-013 hiện trả đúng ba câu hỏi trong `data.questions`. Đây là contract thực tế
được xác nhận bởi provider, Resource và tests; không phải một câu hỏi mỗi request.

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
- Redocly/Feature Tests không thay thế browser test cho Sanctum cookie, CSRF,
  upload file, audio Range hoặc Gemini thật.
