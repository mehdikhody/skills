# Authorization, Policies, and Resource Visibility

## Authorization is a server decision

A route guard, hidden button, role label, or unguessable record ID is not authorization. Every operation must be checked on the server against the current actor, resource, and state. A single service method should own the business decision so routes, jobs, webhooks, and remote endpoints do not drift apart.

## Route protection with `svelte-guard`

Use **`svelte-guard`** for filesystem route guards. Guards run in SvelteKit's server `handle` phase before route `load` functions, form actions, and `+server` handlers. They are the route-entry gate; they do not replace service policies or authorization inside a remote function.

For SvelteKit 3 and Svelte 5, install the current major version:

```bash
npm install svelte-guard
```

The current v2 line requires SvelteKit 3 and Svelte 5. Use the v1 line only when maintaining a SvelteKit 2 application. Confirm the package's peer requirements before upgrading the framework or the guard library.

Register the generated guard hook **after** the hook that resolves the authenticated user into `event.locals`:

```ts
// src/hooks.server.ts
import { sequence } from '@sveltejs/kit/hooks';
import { createGuardHook } from 'svelte-guard';
import { requestContextHandle } from '#lib/server/hooks/request-context.hook';
import { authHandle } from '#lib/server/hooks/auth.hook';

const routeGuardHandle = createGuardHook(
  import.meta.glob('./routes/**/-guard.{ts,js}')
);

export const handle = sequence(
  requestContextHandle,
  authHandle,
  routeGuardHandle
);
```

Place a `-guard.ts` alongside the route directory it protects. Parent guards run before child guards, and a guard covers its directory and nested routes.

```ts
// src/routes/(app)/-guard.ts
import { redirect } from '@sveltejs/kit';
import type { Guard } from 'svelte-guard';

export const guard: Guard<'/(app)'> = ({ locals }) => {
  if (!locals.user) redirect(303, '/login');
  return true;
};
```

```ts
// src/routes/(app)/admin/-guard.ts
import type { Guard } from 'svelte-guard';

export const guard: Guard<'/(app)/admin'> = ({ locals }) => {
  return locals.user?.role === 'admin';
};
```

A guard may return `true` to continue or `false` to deny (403 by default). It may also throw SvelteKit `redirect(...)` or `error(...)`. Use a project-wide `onDeny` handler when the application needs a consistent login redirect or API JSON denial; do not expose internal permission details.

### Guard limitations that must be handled

- **Client navigation:** guards run when the browser sends a request to the SvelteKit server. A client-side navigation that does not trigger a server `load` may not re-run the guard hook. If the route guard must be re-evaluated on path changes, make the root server layout depend on `url.pathname` so SvelteKit invalidates that load during navigation:

  ```ts
  // src/routes/+layout.server.ts
  import type { LayoutServerLoad } from './$types';

  export const load: LayoutServerLoad = ({ url }) => ({
    pathname: url.pathname
  });
  ```

  This makes the root server load depend on the current pathname; it does not replace authorization in the owning service. Keep services authoritative regardless.
- **Remote Functions:** do not rely on `svelte-guard` to protect Remote Function calls. Their route metadata can be client-supplied; each Remote Function must authenticate and call a service that enforces the relevant policy.
- **Prerendered pages:** a prerendered page is generated at build time without a visitor session. Do not prerender private routes that depend on runtime guards.
- **Static deployments:** a static adapter has no SvelteKit server at runtime. Use hosting/platform access control or a server-capable adapter.
- **Error UI:** a guard denial happens before a route renders, so the application's normal `+error.svelte` does not handle that denial. SvelteKit serves `src/error.html` for hook-level denials; customize that static document and test the resulting status and response. Redirects are unaffected.

A guard should check broad route access (signed-in user, role/feature group, API credential). A service should still load the current resource within the correct tenant/visibility scope, run the policy, and perform guarded writes. Never put the only permission check in `-guard.ts` or a layout `load` function.

Official package reference: [svelte-guard](https://www.npmjs.com/package/svelte-guard). Confirm the installed major's peer dependencies and guard API during upgrades; the v2 line is intended for SvelteKit 3 and Svelte 5, while SvelteKit 2 projects should remain on the compatible v1 line.

## Policies

A policy answers whether an actor may perform an action on a resource. Keep it deterministic and free of database/network access. Load the current facts in the service, then pass the minimal actor and resource projection to the policy.

```ts
export const OrderPolicy = {
  view(actor: Actor, order: OrderForPolicy): boolean {
    return actor.organizationId === order.organizationId &&
      (actor.id === order.ownerId || actor.permissions.includes('orders:read-all'));
  },
  cancel(actor: Actor, order: OrderForPolicy): boolean {
    return this.view(actor, order) &&
      order.status === 'placed' &&
      (actor.id === order.ownerId || actor.permissions.includes('orders:cancel-any'));
  }
};
```

CASL can provide a shared ability model for client affordances and server policy composition. Keep server-side policy checks authoritative, and avoid sending the complete private resource to the browser just so a button can decide whether to render.

## Visibility before permission

For private resources, distinguish **visibility** from **action permission**:

1. Authenticate the actor.
2. Load the resource within the tenant and visibility scope.
3. If missing or invisible, return the same non-disclosing `missing` result when revealing existence would leak information.
4. If visible but the actor cannot perform the requested action, return `forbidden` where disclosure is safe.
5. Execute a guarded write that repeats state- and ownership-critical predicates.

This reduces insecure direct object reference risks and prevents an attacker from learning about records that they cannot see.

## Query scopes must match policy visibility

Apply the same visibility predicate to:

- detail reads;
- page query and total count;
- search suggestions and aggregates;
- exports and downloads;
- live query snapshots and subsequent updates.

In multi-tenant applications, tenant isolation is part of every relevant query. Do not fetch a tenant-wide result and filter it in the browser.

Test the SQL result set against the expected `Policy.view` result for each actor class. A secure detail page does not compensate for an overly broad list endpoint.

## Guarded mutations

The policy decision can become stale between the read and the write. Include the critical actor, tenant, ownership, and expected-state predicates in the mutation `WHERE` clause. If no row is returned, map the result to a conflict or non-disclosing outcome consistent with the product's security policy.

A policy check never makes a guarded write redundant, and a guarded write never replaces an explicit policy decision. The two protect different boundaries.

## UI gating

Use a client ability projection to hide or disable controls that the actor cannot use. The goal is to make the interface understandable, not to secure the operation. The server must make the same or stricter decision against fresh data on every request.

When a user has view access but not mutation access, prefer a clear read-only state over removing all contextual controls without explanation. Do not leak sensitive details in disabled-control tooltips or error messages.

## Authorization review checklist

- Can an alternate caller bypass the service?
- Is the row loaded within the correct tenant and visibility scope?
- Is the policy evaluated against fresh state?
- Does the SQL write repeat ownership/state conditions?
- Do list totals, exports, and live updates use the same scope?
- Does a denial reveal resource existence or sensitive fields unintentionally?
- Is the UI check treated only as presentation?
- Is `svelte-guard` configured after authentication, and are its client-navigation, Remote Function, prerender, and static-adapter limitations addressed?
