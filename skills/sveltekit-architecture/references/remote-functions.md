# SvelteKit Remote Functions and Transport Boundaries

## Stability and project choice

Remote Functions are an **experimental SvelteKit 3 capability** in the current framework documentation. They require explicit opt-in through the SvelteKit `experimental.remoteFunctions` option and Svelte's `compilerOptions.experimental.async` option. Their API may change between releases.

Use them only when the project has deliberately enabled them, pinned compatible versions, and accepted the migration risk. Do not silently enable experimental features in an existing production application. Stable `load` functions, form actions, and `+server.ts` handlers remain valid alternatives; SvelteKit documents form actions as feature-complete. See the [Remote Functions documentation](https://svelte.dev/docs/kit/remote-functions), [form actions](https://svelte.dev/docs/kit/form-actions), and [SvelteKit 3 migration guide](https://svelte.dev/docs/kit/migrating-to-sveltekit-3).

If a project adopts Remote Functions, keep definitions in server-only `*.remote.ts` modules and use them as a transport adapter over service methods. Do not place business rules in the remote function.

## Choose the primitive by intent

| Primitive | Use for | Important boundary |
|---|---|---|
| `query` | Read a typed server result | Validate input; return a client-safe projection |
| `query.batch` | Coalesce many small reads of the same kind | Keep batching semantics explicit; avoid one query per row when a set query is better |
| `query.live` | Live read that refreshes as server-side dependencies change | Treat it as a long-lived authorized read; re-check access for each update |
| `command` | Programmatic mutation triggered by a control or interaction | Enforce service policy and guarded writes server-side |
| `form` | HTML form with typed fields and progressive enhancement | Use server validation; protect secret fields and preserve non-JS behavior |
| `prerender` | Data that can safely be computed at build time | Never use for request-specific or private data |

Prefer a single set-based query over `query.batch` when it is simpler and more efficient. Use `query.live` only when live freshness is a real product requirement, not merely because the primitive exists. For mutations that affect active queries, use the framework-supported single-flight refresh/requested-query mechanism only when its semantics match the operation; avoid broad refreshes that reload unrelated data. Check the current [`requested`](https://svelte.dev/docs/kit/remote-functions) and server-driven refresh documentation.

## Remote module responsibilities

A remote module should:

1. Define a runtime input schema using the project's chosen Standard Schema-compatible validator.
2. Resolve the actor and other trusted request metadata from the server request context.
3. Call exactly one service operation for a mutation or a read service for a query.
4. Map expected service outcomes to safe values or framework validation/error/redirect responses.
5. Trigger refresh/invalidation behavior only when the operation affects the relevant client query.

Do not infer authorization from a URL, query string, client-supplied user ID, organization ID, hidden field, or route parameter alone. Treat all client arguments as untrusted even when the TypeScript type is inferred from a shared schema.

## Request context rules

Use the framework's request-event accessor only inside supported server execution contexts. Pass required route parameters and filters as explicit validated arguments. In particular, remote `query` handlers have restrictions on request URL access; do not use request URL state as an authorization signal. The current documented behavior is described in the [Remote Functions API](https://svelte.dev/docs/kit/remote-functions).

## Error mapping

Map known business outcomes centrally. Typical mappings are:

- `unauthenticated` → authentication response or redirect appropriate to the route.
- `missing` → 404/non-disclosing result.
- `forbidden` → 403 only when disclosure is safe.
- `invalid` → field-level validation issue or 400.
- `conflict` → 409 or a specific recoverable outcome.
- `rate_limited` → 429 with a safe retry indication.
- unexpected infrastructure failure → generic 500, with server-side correlation ID.

Do not convert every thrown exception into an expected `Result` failure. Framework redirects, HTTP errors, and validation signals are intentional control flow and must retain their semantics. In particular, do not catch and swallow redirect or HTTP error signals inside a generic service/remote wrapper.

## Avoid transport coupling

Presentation components should receive data, callbacks, and typed form objects as props. Do not import a remote runtime function into a reusable component or Storybook story. The route shell should connect the page to the server transport.
