# Error Handling and Recovery UI

## Expected outcomes vs. defects

Represent normal business outcomes explicitly: invalid input, unauthenticated, missing, forbidden, conflict, rate-limited, or a provider-unavailable condition. Reserve thrown exceptions for unexpected infrastructure defects, violated assumptions, and programmer errors.

Map internal failures to transport responses in one place. Do not expose SQL text, stack traces, raw provider messages, or implementation details in user-facing messages.

## SvelteKit error handling

SvelteKit 3 `handleError` receives a `kind` discriminator for app, framework, validation, and unknown errors. Use the installed framework's public `HandleServerError` type. Never throw from `handleError`; return only safe public data and preserve the framework's default status/message unless there is a specific reason to override them.

A useful policy is:

| Failure kind | Client behavior | Logging |
|---|---|---|
| Validation | Field/form issue or safe 400 | Optional structured warning |
| Unauthenticated | Sign-in response or redirect | Usually informational |
| Invisible/missing resource | Non-disclosing 404 | Usually no stack trace |
| Visible but forbidden | Safe 403 | Security event where useful |
| Conflict/rate limit | 409/429 with recovery guidance | Structured event |
| Unknown runtime/DB failure | Generic 500 with request ID | Error with stack/cause server-side |

When catching around SvelteKit control-flow helpers, preserve redirects and HTTP errors. In current SvelteKit versions, use public `isRedirect` and `isHttpError` guards rather than relying on internal classes or `instanceof` checks.

Do not catch and swallow framework redirect, HTTP error, or validation signals inside a generic promise/result wrapper. They are part of the transport protocol.

## Error UI layers

1. **Local async boundary:** use `<svelte:boundary>` for a recoverable part of a page, with pending and failed snippets where appropriate. Provide a retry action only when retry is safe.
2. **Route error page:** use `+error.svelte` for failures that should replace the route content. Show a short safe message and a request ID when available.
3. **Static catastrophic fallback:** keep `src/error.html` minimal for cases where the normal Svelte app cannot render.

Attach a request ID to unexpected failures and display it in a safe error screen so support reports can be correlated with logs. Never display a stack trace or raw database/provider error to the user.

## Recovery behavior

- A retry control should explain what it retries and preserve safe user input.
- Do not automatically retry non-idempotent mutations.
- Distinguish stale/conflict state from network failure so the user knows whether to reload, edit, or try again.
- Do not clear form input on recoverable validation errors.
- Make an error summary focusable and connect field errors with `aria-describedby`.

## Avoid error camouflage

Do not catch every exception and return `{ success: false }`. Do not map all database errors to `not-found`. Do not treat validation failures as server outages. Preserve enough error provenance internally to diagnose the defect while keeping the client response safe.
