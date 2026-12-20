# Playwright End-to-End Testing

## Purpose

E2E tests verify that a real user can complete critical workflows through the built application, including routing, browser behavior, authentication cookies, persistence, server validation, and UI feedback. They complement unit and integration tests; they are not the right place to test a pure calculation.

## Test environment

- Build and run the application using the production build path where practical.
- Use a dedicated test database and apply real migrations before the run.
- Seed only the data the journey requires; clean it up safely after the run.
- Use fake external adapters or provider sandboxes. Never send real SMS, email, or payments from ordinary E2E tests.
- Keep credentials and provider secrets out of screenshots, traces, and test logs.
- Ensure tests cannot run against a production hostname or DB URL.

## Critical journey coverage

Prioritize a small number of complete flows:

1. Sign in, navigate to a protected page, refresh, and sign out.
2. Create and update a business resource, then verify it persists after reload.
3. Attempt the same action as an unauthorized actor and verify the server rejects it.
4. Submit invalid data and verify the user receives useful, accessible feedback.
5. Trigger a concurrent or stale-state conflict where the product needs to handle it.
6. Verify file upload/download permissions if file handling is part of the product.
7. Verify important notification or live-update behavior when it cannot be covered adequately by integration tests.

## Playwright practices

Use role, label, and text locators that reflect what users perceive. Prefer stable test IDs only when accessible semantics are insufficient. Avoid arbitrary sleeps; wait for visible states, network responses, or explicit test fixtures.

Keep tests independent. Use a fresh browser context where session isolation matters. Reuse an authenticated storage state only when the test's purpose does not include sign-in behavior. Capture traces and screenshots on failure, but redact sensitive data.

## What E2E should not do

- Assert private implementation details or direct SQL state when a user-visible assertion is sufficient.
- Depend on production services or developer-specific local data.
- Replace service authorization tests with one browser denial assertion.
- Retry a flaky test indefinitely and hide the underlying instability.

## Reporting

Report the exact test command, browser/project, passed/failed/skipped counts, and environment used. A successful local dev-server journey is not the same as a production-build check; state which one was run.
