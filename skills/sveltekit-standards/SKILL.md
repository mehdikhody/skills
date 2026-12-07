---
name: sveltekit-standards
description: "Layered SvelteKit features, from Svelte view to database. Use to design, implement, refactor or review remotes, services, policies, queries, Better Auth, CASL, Zod or Drizzle code, to test Svelte views, or to run a UI/UX review."
---

# SvelteKit standards

One application, layered by responsibility:

**Route (→ View)**, and **Route → Remote → Service → Query → DB**

Each layer calls only the next one along its path. A business operation has one owner, its service method, and every caller goes through it: page, job or direct request.

PostgreSQL is the database unless the user says otherwise.

`svelte-standards` governs UI components, design and Svelte unit/component testing. The samples here use plain elements to stay short, so use its `shadcn-svelte` components in the app.

## Layers

| Layer | Home | Owns |
| --- | --- | --- |
| Route | `src/routes/` | URL, remote calls, pending and failed state |
| View | `#lib/components/` | Reusable or stateful UI: rendering from props, intent through callbacks |
| Contract | `#lib/schema/<entity>.schema.ts` | Zod input and client-safe output, shared by both sides |
| Remote | `#lib/remotes/<entity>.remote.ts` | Parsing, request identity, HTTP status, refresh |
| Service | `#lib/server/services/<entity>.service.ts` | Authorization, invariants, orchestration, projection |
| Policy | `#lib/permissions.ts`, `#lib/server/policies/` | Whether this actor may do this to this row |
| Query | `#lib/server/queries/<entity>.query.ts` | SQL, scopes, guarded writes |
| DB | `#lib/server/db/` | Connection, tables, constraints |

`#lib/*` maps to `src/lib/*` in the `package.json` `imports` field. Create a file when its responsibility appears.

## Build a feature

1. **Name the operation.** State the actor, resource, accepted input and every outcome, including denied, missing and conflict. Done when each outcome has a name and the user has made every choice below that applies.

   Ask these during planning, in plan mode if the harness has one, through its question tool. Skip a choice the project has already recorded, and record each new answer in `AGENTS.md` or an ADR.
   - Anything updates live: [HTTP/2 or a broadcaster](references/remote.md#ask-first-http2-or-a-broadcaster)?
   - Sign-in, sign-up, password reset, codes or another action open to abuse: [rate limits in the database, Redis or memory](references/access.md#rate-limits)?
2. **Build the server path.** Write the contract, policy, query, service and remote. Done when each outcome from step 1 has a passing test at the layer that decides it.
3. **Build the UI and route.** Keep simple single-use screens in `+page.svelte`; extract a prop-only view when reused or stateful, and write Vitest tests for extracted logic or stateful views per `svelte-standards`. Done when the real page completes the operation, the result survives a reload, and any unit/component tests pass.
4. **Review the UI** after any visible change, following [UI review](references/ui-review.md). Done when every blocker and major finding is fixed and rechecked.

Report the checks you ran and anything left unverified.

To review existing code, trace one operation along the same path. Look for a caller that can skip the service's decision, a raw row reaching the client, and a check that goes stale before its write.

## Guides

All guides build the same feature: an author publishes a draft post.

| Read | When working on |
| --- | --- |
| [UI](references/ui.md) | Routes, prop-only views and Vitest component test example |
| [UI review](references/ui-review.md) | Judging a component or screen, or briefing a reviewer agent |
| [Remote](references/remote.md) | Zod contracts, queries, commands, forms, live reads, client errors |
| [Service](references/service.md) | Business operations, transactions, external providers |
| [Data](references/data.md) | Drizzle tables, queries, list scopes, migrations |
| [Access](references/access.md) | Better Auth sessions, request hooks, CASL rules, policies, logging |
| [Testing](references/testing.md) | Choosing a test layer, service and database tests, Playwright journeys |
