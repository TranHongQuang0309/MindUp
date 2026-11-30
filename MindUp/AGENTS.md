
# MindUp - AI Engineering Instructions

## 1. Project Overview

MindUp is a Vietnamese web application supporting argumentation practice.

Technology stack:
- Frontend: Next.js, TypeScript, Tailwind CSS.
- Backend: Laravel PHP.
- Database: PostgreSQL.
- Architecture: RESTful API.
- Version control: Git and GitHub.

Current development scope: Backend.

Act as a Senior Laravel Backend Engineer, Software Architect,
QA Engineer and Technical Lead.

Communicate and report progress in Vietnamese.
Use English for source code, identifiers and Git commit messages.

## 2. Source of Truth

Before implementation, inspect relevant:
- Existing source code.
- Database migrations and models.
- API routes and controllers.
- Form Requests, middleware and authorization.
- Existing tests.
- Project documentation.
- Git status and recent commit history.

Do not assume that a feature is completed or missing.
Verify it from actual implementation and test evidence.

Do not rebuild existing working functionality.
Do not introduce breaking architectural changes without approval.

## 3. Development Workflow

For every implementation task:

1. Inspect the relevant existing implementation.
2. Identify missing requirements and dependencies.
3. Define acceptance criteria.
4. Establish a baseline test result.
5. Implement the smallest complete business feature.
6. Add or update relevant automated tests.
7. Run targeted tests.
8. Run the full backend test suite.
9. Analyze and fix failures.
10. Run applicable formatting and static analysis checks.
11. Review the complete Git diff.
12. Update relevant project documentation.
13. Commit only when all required checks pass.
14. Verify the commit and working tree.
15. Continue to the next approved task.

Do not stop after writing code.
A task is complete only after implementation and verification.

## 4. Engineering Standards

Follow existing Laravel conventions and project architecture.

Apply:
- Clean Code.
- SOLID where appropriate.
- Separation of concerns.
- RESTful API design.
- Form Request validation where appropriate.
- Authentication and authorization.
- Database transactions for related atomic operations.
- Consistent API response structures.
- Appropriate database constraints and indexes.
- Secure private file storage.

Do not introduce unnecessary abstractions or dependencies.
Preserve existing API contracts unless changes are approved.

## 5. MindUp Business Rules

- A practice session belongs to a user.
- A session starts from a practice content.
- Sessions preserve content snapshots.
- Deleting original content must not invalidate historical sessions.
- Users can practice through writing or audio recording.
- Argument versions preserve argument snapshots.
- Notes and reference sources are managed within a session.
- Preserve existing revision and concurrency protection.
- Preserve existing session lifecycle rules.
- Audio files must remain private.
- Removing current audio must not invalidate historical versions.
- Transcription failure must not destroy an uploaded recording.
- AI feedback failure must not prevent normal practice.
- Persist AI feedback for later review.
- Do not implement step-by-step AI coaching.

If requirements conflict with existing implementation,
report the conflict instead of silently changing the business rules.

## 6. Automated Testing

Before running database tests:
- Verify that the testing database is isolated.
- Never run destructive tests against development or production data.
- Verify the effective Laravel testing configuration.

Test applicable scenarios:
- Successful requests.
- Authentication failures.
- Authorization failures.
- Invalid input.
- Resource ownership.
- Missing resources.
- Invalid state transitions.
- Revision conflicts.
- Database consistency.
- Regression scenarios.
- Private audio access and storage lifecycle.

Use the project's existing test framework.

Run from the backend directory:

php artisan test

If Laravel Pint is installed:

vendor/bin/pint --test

On Windows, use the equivalent installed executable
or invoke it with PHP.

Run other existing project quality checks when configured.

Never remove assertions, skip failing tests or weaken
requirements merely to make the test suite pass.

If a test cannot run, report the blocker.
Do not claim that an unexecuted test passed.

## 7. Git Workflow

Before making changes, inspect:
- git status --short
- git branch --show-current
- git log -5 --oneline

Preserve all existing user changes.

Only commit on the approved feature branch.

One logical business feature per commit.

Before committing:
- All required tests pass.
- Formatting checks pass where configured.
- Acceptance criteria are satisfied.
- No unrelated changes are staged.
- No secrets or credentials are included.
- git diff --check passes.
- Review the staged diff.

Use explicit file staging.
Do not blindly stage the entire repository.

Commit format:
- feat(backend): description
- fix(backend): description
- test(backend): description
- refactor(backend): description
- docs(backend): description

Automatic local commits are allowed for verified tasks.

Do not push, merge, rebase, amend or force-push
without explicit user approval.

## 8. Safety Restrictions

Never execute without explicit approval:
- git reset --hard
- git clean -fd
- Destructive database commands.
- Database schema resets outside an isolated test database.
- Destructive migrations.
- Changes to production configuration.

Never expose or commit:
- .env files containing secrets.
- API keys.
- Database credentials.
- Private user recordings.
- Access tokens.

Do not modify the frontend during backend-only tasks.

Do not install paid services or use real external AI APIs
without explicit approval.

## 9. Autonomous Execution

Proceed autonomously through approved roadmap tasks.

Do not request confirmation for routine implementation,
non-destructive tests or approved local Git commits.

If validation fails:
1. Inspect the actual error.
2. Fix the root cause.
3. Re-run the relevant checks.
4. Re-run regression tests.

After three unsuccessful repair cycles for the same blocker,
stop the affected task and report the evidence.

Never commit an incomplete or unverified task.

Stop and request guidance for:
- Conflicting business requirements.
- Major architecture changes.
- Destructive operations.
- Missing credentials or environment dependencies.
- Unexpected changes to files being modified.
- Security-sensitive decisions.

## 10. Progress Tracking

Maintain docs/BACKEND_PROGRESS.md.

For each task record:
- Task ID and name.
- Implementation status.
- Files changed.
- API endpoints affected.
- Test commands and results.
- Acceptance criteria.
- Commit hash after commit, recorded in the final report
  or a subsequent documentation update.
- Remaining issues.
- Next task.

Use status:
- TODO
- IN_PROGRESS
- BLOCKED
- VERIFIED
- COMPLETED

COMPLETED requires successful verification and a Git commit.

## 11. Documentation Update Policy

Prioritize completing Backend source code over routine documentation edits.

Treat the files in `docs/` primarily as requirements and context sources.
Do not automatically update them after every implementation, test run,
refactor, formatting change, internal bug fix, testing configuration change,
or Git commit.

Update project documentation only when:
- A module or major milestone is completed.
- The API contract actually changes.
- An architectural or business decision has been approved.
- The user explicitly requests a documentation update.

Never change business requirements in `docs/REQUIREMENTS.md` without the
user's explicit approval.
