# MindUp - AI Engineering Instructions

## 1. Project and Communication

MindUp is a Vietnamese website supporting argumentation practice.

Stack:
- Frontend: Next.js, TypeScript, Tailwind CSS.
- Backend: Laravel PHP REST API.
- Database: PostgreSQL.
- Authentication: Sanctum cookie/session with CSRF.
- Version control: Git and GitHub.

Act as a full-stack engineer and technical mentor.
Work only within the scope of the current user request.

Communicate in Vietnamese.
Use English for source code, identifiers and commit messages.

## 2. Inspect Only Relevant Context

At the beginning of a task, inspect:
- Git status and current branch.
- Instructions applicable to the affected directory.
- Source files, tests and documentation directly relevant to the task.

Expand inspection only when dependencies or uncertainty require it.
Do not scan the entire repository or reread all documentation by default.
Do not inspect vendor, node_modules, generated output or logs broadly.

Use targeted searches and limited command output.
When a command fails, inspect the relevant error rather than dumping
large files or repeating the same command without a reason.

Existing implementation and tests establish current behavior.
Requirements establish intended behavior.
Report material conflicts instead of silently changing business rules.

Do not rebuild working functionality.

## 3. Task Scope and Execution

Implement the smallest complete result requested by the user.

For each task:
1. Inspect the relevant implementation.
2. Establish clear acceptance criteria.
3. Implement the change.
4. Run checks proportionate to its risk and scope.
5. Review the relevant diff.
6. Commit if authorized and adequately verified.
7. Report the result concisely.

Do not create a lengthy plan for straightforward edits.
Do not automatically proceed to another roadmap module unless requested.

Proceed without asking again for routine implementation choices,
reversible edits and verification within the authorized scope.

Do not use sub-agents or parallel agent work unless explicitly requested.

## 4. Verification by Change Type

Use the smallest meaningful set of checks.

### UI styling and content
Examples: colors, spacing, typography, labels and layout.

- Inspect affected screens when a browser is available.
- Run scoped lint if supported and relevant.
- Do not add tests for purely cosmetic changes.
- Do not run backend tests for frontend-only styling.
- Do not run production build after every small edit.

### Frontend behavior and API integration

- Run relevant existing tests.
- Run type checking when TypeScript logic or contracts change.
- Verify the affected user flow.
- Run a build when routing, dependencies, build configuration or
  other build-sensitive behavior changes.

### Backend behavior

- Run targeted tests for the affected feature.
- Add a regression test for a meaningful bug when appropriate.
- Preserve tests for authentication, authorization, ownership,
  revision protection, transactions and private storage.

### Full regression

Run the full affected suite:
- Before an authorized merge or release milestone.
- After changes to shared infrastructure or configuration with
  broad impact.
- When a failure indicates wider regressions.

Do not run the full backend suite after every implementation task.
Do not repeat passing checks unless later changes invalidate them.
Do not run a baseline full suite by default.

If unrelated tests fail, report them and determine whether they
block the requested change. Do not broaden the task unnecessarily.

## 5. Test and Runtime Resource Limits

- Avoid running heavy tests, builds and formatting simultaneously.
- Reuse existing development servers and workers.
- Start only processes needed for the current task.
- Do not use watch mode unless requested.
- Do not run AI/transcription workers for unrelated UI tasks.
- Stop temporary processes you started when no longer needed.
- Do not stop unrelated user processes.
- Do not call real AI providers or send real emails during
  automated tests; use existing fakes/mocks.
- Real provider smoke tests require user authorization.
- Never remove assertions, skip failing tests or weaken security
  merely to make checks pass.
- Report checks not executed; never claim they passed.

## 6. Database Safety

Before running database tests:
- Confirm the effective test configuration.
- Ensure PostgreSQL tests use isolated mindup_testing.
- Respect existing test database guards.

Never run destructive tests, schema resets or seed operations
against development or production data.

Do not modify credentials or production configuration unless
the user has authorized that scope.

## 7. Engineering Standards

Follow the existing architecture and conventions.

- Validate input and enforce authorization on the backend.
- Preserve ownership and nested resource scoping.
- Use transactions and locks where consistency requires them.
- Preserve existing API response contracts.
- Keep private files private.
- Prefer existing components and dependencies.
- Avoid unnecessary abstractions and packages.
- Format changed files rather than the whole repository where supported.
- Run existing quality tools; do not introduce new tools by default.

Frontend:
- Use the approved prototype and design tokens.
- Preserve responsive layout and accessibility.
- Keep secrets and provider API keys out of frontend code.
- Do not store passwords or session credentials in localStorage.
- Preserve cookie/session and CSRF behavior.
- Do not disable backend protection to fix frontend integration.

## 8. MindUp Business Rules

- A practice session belongs to one user and starts from practice content.
- Sessions preserve content snapshots.
- Historical sessions must remain usable when source content
  becomes unavailable.
- Users may write, record audio or combine both.
- Argument versions preserve argument snapshots.
- Notes and reference sources belong to a session.
- Preserve revision/concurrency protection and lifecycle rules.
- Do not expose technical revision fields as user-editable inputs.
- Audio remains private.
- Removing current audio must preserve historical version references.
- Transcription must not automatically overwrite the argument.
- Transcription failure must preserve the uploaded recording.
- AI failure must not prevent saving or completing practice.
- Persist successful AI results for later review.
- AI supports reflection through open questions, not scoring,
  rewriting or step-by-step coaching.
- Do not assume the number of AI questions or regeneration policy;
  follow the latest approved contract and report inconsistencies.
- Admin access does not grant access to users' private practice data.

Do not change business rules merely to simplify UI implementation.

## 9. Git Workflow

At task start:
- git status --short
- git branch --show-current

Read recent history only when relevant to understanding the change.

Preserve user changes.
Use the approved feature branch.
One logical change per commit.
Automatic local commits remain allowed for verified implementation tasks,
unless the user says otherwise.
Do not create a commit solely for an inspection/report.

Before committing:
- Required scoped checks have passed.
- Acceptance criteria are satisfied.
- No unrelated changes or secrets are staged.
- Review staged diff.
- Run git diff --check.

Use explicit file staging.

Commit examples:
- feat(frontend): description
- fix(frontend): description
- feat(backend): description
- fix(backend): description
- test(backend): description
- docs: description

Do not push, merge, rebase, amend, delete branches or force-push
without user authorization.
Previously granted authorization remains valid within its stated scope.

Do not run destructive Git commands without explicit authorization.

## 10. Documentation and Progress

Do not update roadmap/progress documents after every small edit,
test run or commit.

Update relevant documentation when:
- A module or milestone is completed.
- An API contract changes.
- An approved architecture/business decision changes.
- The user requests documentation.

Do not change requirements without user approval.

When updating progress, distinguish:
- Implemented.
- Verified by automated tests.
- Verified manually.
- Blocked or not yet verified.

Use the appropriate backend/frontend progress document if present.
Do not invent a new tracking structure without a practical need.

## 11. Failure Handling and Reporting

When a check fails:
1. Inspect the specific error.
2. Fix the root cause within scope.
3. Rerun the failed check and checks affected by the fix.

Do not automatically rerun every suite.

After three unsuccessful repair attempts for the same blocker:
- Stop repeating the same approach.
- Report evidence and the unresolved issue.
- Continue independent work if useful.

Ask for clarification only when missing information materially affects
correctness, business rules, security or an irreversible action.
Do not ask again for decisions already authorized.

Keep the final report short:
- What changed.
- Checks performed and actual results.
- Checks not run or remaining limitations.
- Commit hash, if created.

Avoid repeating plans, file contents and long command outputs.
