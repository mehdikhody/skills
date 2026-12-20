---
name: sveltekit-architecture
description: A self-contained architecture guide for building, testing, and reviewing full-stack SvelteKit 3 and Svelte 5 applications. Covers domain-driven backend layers, Drizzle/PostgreSQL, authentication, svelte-guard route protection, rate-limiter-flexible, Runed and Lodash utilities, Storybook components/pages/layouts, structured logging, and testing.
---

# SvelteKit Architecture

Use this guide to design and change a SvelteKit application as one coherent system. It defines server/client boundaries, business-operation ownership, route protection, reusable reactive UI, isolated Storybook development, and tests at the layer that owns each behavior.

The examples assume **SvelteKit 3**, **Svelte 5**, **TypeScript**, **PostgreSQL**, **Drizzle ORM**, **Zod**, **Better Auth**, **CASL**, **rate-limiter-flexible**, **svelte-guard**, **Runed**, **Lodash**, **Pino**, **Vitest**, **Storybook**, and **Playwright** where applicable. These are project conventions, not a reason to overwrite an existing lockfile or add packages without checking the repository. The utility and security libraries named here are the preferred choices when the corresponding capability is needed.

## Start every task here

1. Inspect the repository before changing it: `package.json`, lockfile, `vite.config.ts`, `src/app.d.ts`, `src/hooks.*`, route files, TypeScript/ESLint configuration, Storybook configuration, and relevant tests.
2. Confirm installed SvelteKit, Svelte, Storybook, and library versions. Follow the documentation for the installed version, not a snippet copied from a different major release.
3. Check whether Remote Functions are enabled. They remain experimental in SvelteKit 3 and require explicit project configuration. Do not assume they are available or turn them on silently. See [Remote Functions](references/remote-functions.md).
4. Identify the operation, actor, resource, validated input, state transition, side effects, and every expected outcome before coding.
5. Read only the reference documents relevant to the task, then trace one real operation through the layers before editing.
6. For visible UI work, build and review stories in Storybook. Do not use the running SvelteKit application as the UI-review environment; see [Storybook](references/storybook.md) and [UI review](references/ui-review.md).
7. Run the smallest meaningful tests first, then the wider checks warranted by the change. Report exactly what ran and what did not.

## Architecture at a glance

```text
Browser
  Route / Layout
    └── PageView and feature components
          └── callback or form submission
                └── SvelteKit transport boundary
                      └── Service (owns the use case and transaction)
                            ├── Policy (authorization decision)
                            ├── Domain (pure business rules)
                            ├── Query (SQL and guarded persistence)
                            ├── Adapter (external I/O)
                            └── Event / notification scheduling
                                  └── PostgreSQL and external systems
```

Cross-cutting request flow:

```text
Request context / request ID
  → authentication and locals
    → svelte-guard route checks
      → route, action, endpoint, or load
        → service-level authorization and rate limits
```

Route guards protect request entry paths. Services remain the authority for business authorization. Rate limits protect resource consumption and abuse-prone operations; they are not authorization checks.

A feature may omit layers that have no responsibility to perform. Do not add a domain module, adapter interface, remote endpoint, or page-view wrapper just to satisfy a folder diagram. Keep the boundaries that protect actual invariants.

## Non-negotiable invariants

- **One owner per business operation.** A service method owns orchestration, authorization, transaction boundaries, and side-effect scheduling. Routes, remotes, jobs, and webhooks call that method rather than reimplementing the use case.
- **The server is authoritative.** Client-side permission checks improve the interface but never authorize a request. Validate every untrusted input at the server boundary and project explicit client-safe outputs.
- **Visibility precedes permission.** Do not reveal the existence of an inaccessible record. Apply the same visibility predicate to single reads, lists, counts, exports, and live updates.
- **Route guards are an early gate, not the policy layer.** Use `svelte-guard` for route-level access decisions, then enforce resource and action permissions again inside the owning service. Remote Functions and prerendered/static routes have additional guard limitations.
- **Rate limits use one library and explicit policies.** Use `rate-limiter-flexible`, with a shared store for multi-instance production deployments. Never accidentally turn a store failure into unlimited attempts.
- **Policies and guarded writes are complementary.** Evaluate permission against current state, then repeat security- and state-critical predicates inside the SQL mutation to close race windows.
- **Keep the domain pure.** Business calculations and state transitions should not import databases, framework APIs, environment variables, clocks, loggers, or network clients.
- **Transactions belong to the use case.** Keep related reads and writes atomic. Dispatch best-effort work only after commit; persist must-deliver work in an outbox in the same transaction.
- **Keep browser code browser-safe.** Components and shared client modules must not import server implementations, private environment values, database clients, or secret-bearing modules.
- **Use Storybook as the UI workshop.** Components, page views, and layouts all need representative stories. Perform visual and interaction review inside Storybook, not against a running application.
- **Prefer explicit, typed outcomes.** Return named business outcomes for expected cases. Reserve thrown exceptions for unexpected infrastructure failures and programming defects.
- **Verify at the layer that decides the behavior.** Unit-test pure decisions, database-test persistence and races, Storybook-test component interaction, and E2E-test critical journeys.

## Reference map

| Reference | Read when working on |
|---|---|
| [Architecture](references/architecture.md) | Feature workflow, dependency direction, directory layout, and operation tracing |
| [TypeScript and contracts](references/typescript-and-contracts.md) | Zod schemas, DTOs, error unions, `Result`, retries, and module design |
| [Backend](references/backend.md) | Services, domains, policies, queries, server-only code, and layer boundaries |
| [Database](references/database.md) | Drizzle tables, PostgreSQL, transactions, guarded writes, list scopes, and migrations |
| [Authentication](references/authentication.md) | Better Auth, sessions, cookie handling, and identity resolution |
| [Authorization](references/authorization.md) | CASL, `svelte-guard`, policy decisions, resource visibility, and UI gating |
| [Rate limiting](references/rate-limiting.md) | `rate-limiter-flexible`, shared stores, policy keys, and HTTP 429 responses |
| [Remote Functions](references/remote-functions.md) | `query`, `query.batch`, `query.live`, `command`, `form`, and experimental setup |
| [Forms](references/forms.md) | Progressive enhancement, validation, field issues, pending state, and safe secret fields |
| [Routing](references/routing.md) | Filesystem routes, typed params, layouts, route groups, and route handlers |
| [Layouts](references/layouts.md) | Root/nested layouts, application shells, layout data, and Storybook stories |
| [Navigation state](references/navigation-state.md) | Search params, snapshots, shallow routing, drawers, and history behavior |
| [Hooks](references/hooks.md) | `init`, `handle`, request context, hook ordering, `transport`, and `reroute` |
| [Error handling](references/error-handling.md) | `handleError`, error categories, async boundaries, and recovery UI |
| [Realtime](references/realtime.md) | Event bus design, PostgreSQL `LISTEN`/`NOTIFY`, and authorized live queries |
| [Logging](references/logging.md) | Pino, request context, hooks, pretty development output, redaction, and audit records |
| [Observability](references/observability.md) | SvelteKit tracing, OpenTelemetry, metrics, and operational alerts |
| [Notifications](references/notifications.md) | In-app notifications, live badges, and reliable email/SMS delivery |
| [Integrations](references/integrations.md) | External API adapters, webhooks, idempotency, retries, and environment drivers |
| [Storage](references/storage.md) | File metadata, local/object storage, streaming, and download authorization |
| [Deployment](references/deployment.md) | SvelteKit adapters, environment configuration, startup, health, and shutdown |
| [Components](references/components.md) | Svelte 5 components, UI primitives, props, callbacks, and component stories |
| [Pages](references/pages.md) | Thin route shells, full-page views, responsive app shells, and page stories |
| [State management](references/state-management.md) | Runes, `.svelte.ts`, derived state, context, persistence, and reactive state design |
| [Utility libraries](references/utility-libraries.md) | Runed utilities, Lodash use cases, and TypeScript declarations |
| [Drag and drop](references/drag-and-drop.md) | Sortable lists, drag handles, optimistic ordering, and rollback |
| [Design system](references/design-system.md) | shadcn-svelte, Tailwind tokens, themes, RTL, and typography |
| [Project setup](references/project-setup.md) | SvelteKit 3 setup, config, aliases, dependencies, lint boundaries, and environment loading |
| [Storybook](references/storybook.md) | Component, page, and layout stories; isolated UI development and testing |
| [Component testing](references/component-testing.md) | Vitest, Svelte runes, browser-mode component tests, Storybook interaction, and wrappers |
| [Backend testing](references/backend-testing.md) | Domain/policy unit tests and PostgreSQL service/query integration tests |
| [E2E testing](references/e2e-testing.md) | Playwright, test databases, built-app testing, and critical user journeys |
| [UI review](references/ui-review.md) | Visual and interaction review performed exclusively inside Storybook |

## Feature completion checklist

A feature is complete when the following are true:

- Its actor, resource, input contract, authorization rules, state transitions, and expected outcomes are explicit.
- Each business operation has one server-side owner.
- Route access is guarded where appropriate, and business authorization is enforced again in the service.
- Abuse-prone operations use a named `rate-limiter-flexible` policy with an intentional shared-store failure strategy.
- Expected failures are represented intentionally and mapped to safe transport responses.
- Visibility is enforced consistently in reads, lists, counts, and mutations.
- Concurrency-sensitive writes are guarded in SQL and protected by database constraints where appropriate.
- External side effects cannot escape a rolled-back transaction or duplicate consequential work after a retry.
- Client output contains only fields intended for that client.
- UI covers default, loading, pending, empty, failed, disabled/read-only, long-content, and responsive states as applicable.
- Components, page views, and layouts have representative Storybook stories, and visible UI changes have been reviewed there.
- Targeted tests and relevant quality checks pass; skipped checks are named with reasons.
