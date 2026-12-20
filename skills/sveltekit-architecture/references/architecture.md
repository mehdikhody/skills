# Application Architecture and Feature Workflow

## Dependency direction

Treat the application as a set of layers with one-way dependencies. The exact folder layout can vary, but the responsibilities should remain visible:

```text
Route / Layout
  └── View and transport wiring
       └── Remote Function, load, form action, or endpoint
            └── Service / use case
                 ├── Policy
                 ├── Domain
                 ├── Query / repository
                 ├── Adapter
                 └── Event and notification scheduling
                      └── Database / external provider
```

A service is the single owner of a business operation. A route, job, webhook, and server-side command should converge on the same service method. Avoid alternate write paths that repeat only part of the validation or authorization logic.

## Feature-first workflow

### 1. Describe the operation

Write down:

- **Actor:** anonymous visitor, authenticated user, organization member, administrator, or system process.
- **Resource:** the record or aggregate being read or changed.
- **Input:** a validated schema, including limits on collection sizes and nested fields.
- **Preconditions:** visibility, permission, current state, quota, ownership, tenant, and concurrency assumptions.
- **Outcomes:** success and every expected failure, such as `unauthenticated`, `missing`, `forbidden`, `invalid`, `conflict`, `rate_limited`, or `unavailable`.
- **Side effects:** database writes, events, notifications, emails, SMS, billing, file operations, or remote API calls.

Resolve decisions that affect data correctness before implementation: transaction scope, idempotency key, outbox requirement, rate-limit store, and retry policy.

### 2. Implement the server decision path

Implement only the boundaries the operation needs:

1. Input and output contract.
2. Pure domain decision where rules are non-trivial.
3. Policy for actor/resource authorization.
4. Query methods for the reads and guarded writes.
5. Service method that owns orchestration and transaction boundaries.
6. Transport endpoint that validates, derives request identity, invokes the service, and maps outcomes.

Test each named outcome at the lowest layer that decides it before building the UI.

### 3. Wire the UI

Keep route files focused on route-specific data and transport wiring. Put substantial or reusable presentation in prop-driven components or full-page views. Keep UI modules free from database, private environment, and service imports.

The view receives data and callbacks. The route or a thin controller handles transport calls, navigation, URL state, and framework-specific error boundaries.

### 4. Verify and review

Run focused unit tests, database integration tests, component tests, and critical browser journeys according to the changed layers. Inspect visible changes in a real browser. Report exact commands and gaps; do not report an unrun check as passing.

## Suggested project layout

```text
src/
  app.d.ts
  hooks.server.ts
  hooks.ts
  params.ts
  routes/
    (auth)/sign-in/+page.svelte
    (app)/orders/+page.svelte
    (app)/orders/[orderId=uuid]/+page.svelte
    api/health/+server.ts
  lib/
    components/
      ui/
      layouts/
      pages/
      orders/
    remotes/
    schema/
    types/
    utils/
    server/
      auth.ts
      db/
        index.ts
        tables/
      domain/
      policies/
      queries/
      services/
      adapters/
      hooks/
      workers/
      logger.ts
```

Create files when their responsibility exists. Do not create empty folders or layers speculatively. Use one canonical import alias rather than a collection of overlapping aliases.

## Review one operation end-to-end

For an existing feature, trace a single read or mutation. Ask:

1. Can any caller bypass the service that owns the operation?
2. Can a client bundle import a server module or private environment value?
3. Is every input validated at the trust boundary?
4. Does the service check current visibility and permission before acting?
5. Can a concurrent request invalidate a check before the SQL write?
6. Can a raw database row, token, password, or provider response reach the client?
7. Can a side effect be emitted before commit, duplicated by retry, or lost after process failure?
8. Are expected failures mapped differently from unknown infrastructure failures?

## Keep abstractions earned

Prefer plain TypeScript functions and module-level objects for application code. Use classes when they provide a real benefit, such as encapsulating a stateful connection, filesystem root, or external provider client. Avoid a dependency-injection container, generic repository framework, event framework, or elaborate result abstraction unless actual complexity demands it.
