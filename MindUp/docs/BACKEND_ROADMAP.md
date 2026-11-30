
# MindUp - Backend Development Roadmap

## 1. Objective

Complete the MindUp backend according to
the approved system requirements.

Each task must be independently implemented,
tested, reviewed and committed where applicable.

## 2. Task Status

- UNVERIFIED
- TODO
- IN_PROGRESS
- BLOCKED
- VERIFIED
- COMPLETED

## 3. Development Tasks

| ID | Module | Status |
|---|---|---|
| BE-000 | Backend Audit | COMPLETED |
| BE-001 | Foundation | COMPLETED |
| BE-002 | Authentication | COMPLETED |
| BE-003 | User Management | COMPLETED |
| BE-004 | Practice Content | COMPLETED |
| BE-005 | Practice Session | COMPLETED |
| BE-006 | Argument | COMPLETED |
| BE-007 | Argument Version | COMPLETED |
| BE-008 | Practice History | COMPLETED |
| BE-009 | Audio Recording | COMPLETED |
| BE-010 | Note Management | COMPLETED |
| BE-011 | Reference Source | COMPLETED |
| BE-012 | Transcription | COMPLETED |
| BE-013 | AI Feedback | COMPLETED |
| BE-014 | Administration | COMPLETED |
| BE-015 | Integration Testing | COMPLETED |
| BE-016 | Backend Finalization | COMPLETED |

## 4. Task Specifications

### BE-000: Backend Audit

Status: COMPLETED

Objectives:
- Inspect existing backend implementation.
- Verify Git history.
- Verify migrations and database relationships.
- Inspect API endpoints.
- Verify testing environment.
- Run baseline tests.
- Identify missing functionality.

Deliverables:
- Updated BACKEND_ROADMAP.md
- Updated BACKEND_PROGRESS.md
- Updated API_SPECIFICATION.md

Verification summary (2026-11-30):
- Branch `feature/backend-setup`, audited at `8e1fcb3`.
- 26 API routes are registered under `/api/v1`.
- Existing implementation covers authentication, practice content,
  practice sessions, argument versions, history and private audio.
- Notes and reference sources are only synchronized through the session
  update payload; the required standalone CRUD APIs are missing.
- User profile management, transcription, AI feedback APIs and
  administration APIs are missing.
- The suite contains only two example tests and no business API tests.
- PHPUnit targets SQLite `:memory:`, but PDO SQLite is unavailable in the
  current PHP runtime. Database-backed tests cannot run safely yet.
- Laravel Pint baseline was repaired; semantic verification remains
  required per module.

Next eligible task:
- BE-001 Foundation: restore an executable isolated database test
  environment and add migration/relationship verification.

### BE-009: Audio Recording

Status: UNVERIFIED

Requirements:
- Private audio upload.
- File validation.
- Recording selection.
- Recording deselection.
- Ownership authorization.
- Historical version protection.
- Secure audio retrieval.

Dependencies:
- Authentication.
- Practice Session.
- Argument.
- Argument Version.

Acceptance Criteria:
- Valid recordings can be uploaded.
- Invalid recordings are rejected.
- Unauthorized access is rejected.
- Current recording can be removed.
- Historical recordings remain available.
- Existing regression tests pass.

### BE-010: Note Management

Status: UNVERIFIED

Requirements:
- List notes.
- Create note.
- Update note.
- Delete note.
- Validate input.
- Enforce ownership.
- Enforce session lifecycle rules.

Dependencies:
- Authentication.
- Practice Session.

Acceptance Criteria:
- All required note operations work.
- Validation errors are handled.
- Unauthorized access is rejected.
- Session restrictions are respected.
- Automated tests pass.

### BE-011: Reference Source Management

Status: UNVERIFIED

Requirements:
- List reference sources.
- Create reference source.
- Update reference source.
- Delete reference source.
- Validate source data.
- Enforce ownership.

Dependencies:
- Authentication.
- Practice Session.

Acceptance Criteria:
- All required operations work.
- Invalid input is rejected.
- Unauthorized access is rejected.
- Automated tests pass.

### BE-012: Speech Transcription

Status: COMPLETED

Prerequisite:
Gemini Developer API and the asynchronous integration design were approved.

Requirements:
- Process audio transcription.
- Track transcription status.
- Persist transcription result.
- Handle transcription errors.
- Preserve original audio.

Verification summary (2026-11-30):
- Added owner-scoped POST/GET transcription APIs and database queue processing.
- Added attempt protection, bounded retry, stuck-request recovery and shared atomic quotas.
- Enforced duration/file limits and safe Gemini response/error classification.
- Verified with mocked-provider feature tests; no live Gemini request was made by the suite.

### BE-013: AI Feedback

Status: COMPLETED

Prerequisite:
Gemini provider and the version-scoped exploratory-question contract are approved.

Requirements:
- Generate minimal argument feedback.
- Persist feedback.
- Allow feedback retrieval.
- Handle service failures.
- Preserve normal practice workflow.

Approved design:
- Request feedback for one saved argument version owned by the current user.
- Prefer text snapshot; use a completed transcript only for audio-only versions.
- Persist the actual input and exactly three Vietnamese exploratory questions.
- Reuse the database queue and shared Gemini project quota from BE-012.
- Keep per-user request limits, timeout and retry policy configurable.
- Never mutate argument/session/version state as a feedback side effect.

Verification summary (2026-11-30):
- Added version-scoped POST/GET APIs, persisted input snapshots and asynchronous status.
- Reused the Gemini client and shared project daily/RPM counters from BE-012.
- Verified text and audio-transcript input, ownership, idempotency, stale attempts and safe retries.
- Full suite: 90 passed, 986 assertions; no skipped tests.
- A live Gemini check with synthetic input returned exactly three valid Vietnamese questions.

### BE-015: Integration Testing

Status: COMPLETED

Verification summary (2026-11-30):
- Cross-module practice workflow, snapshots, lifecycle and revisions verified.
- Shared-content availability transitions verified against existing sessions.
- Text, audio and combined arguments verified with recording isolation.
- Session deletion queues cleanup only for files owned by the deleted session.
- Real HTTP session logout, account locking and password-reset revocation verified.
- Browser-level Sanctum CSRF exchange still requires manual HTTP verification.
- Verified code milestone: `160d41e`.

### BE-016: Backend Finalization

Status: COMPLETED

Verification summary (2026-11-30):
- Verified all migrations on the isolated PostgreSQL `mindup_testing` database.
- Verified the complete API suite, route middleware, Composer metadata and Pint formatting.
- Added deployment, queue-worker, TLS/CA, Sanctum and smoke-test operating guidance.
- Corrected manual retry after an administrator fixes Gemini configuration or credentials.
- Full suite: 83 passed, 923 assertions; no skipped tests.
- BE-013 was completed after finalization under the subsequently approved contract.

## 5. Definition of Done

A development task is completed when:

- Business requirements are satisfied.
- Implementation is complete.
- Relevant automated tests are added.
- Targeted tests pass.
- Full regression tests pass.
- Code quality checks pass.
- API documentation is updated.
- Git diff is reviewed.
- Local Git commit is created.
- Progress is documented.

## 6. Execution Rules

- Do not implement completed functionality again.
- Verify UNVERIFIED tasks before changing code.
- Resolve dependencies before starting tasks.
- Stop blocked tasks when approval is required.
- Do not commit incomplete implementations.
- Do not push automatically.
