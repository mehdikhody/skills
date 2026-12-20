# SvelteKit Hooks and Request Lifecycle

## Keep hook composition small

Use `src/hooks.server.ts` as a composition root. Extract named handlers for request IDs/log context, authentication, and other cross-cutting request concerns. Use `sequence(...)` to make execution order explicit.

Recommended order:

1. request ID and logging context;
2. authentication/session resolution and `event.locals` population;
3. `svelte-guard` route checks;
4. SvelteKit route resolution.

A minimal composition looks like this:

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

The request-context hook should run early enough that later hooks and handlers can use the correlation ID. Authentication hooks should attach a verified session to `event.locals`, not trust identity headers supplied by an arbitrary client. The guard hook must run after authentication because guard files commonly read `locals.user` or `locals.session`.

Keep rate limiting attached to the relevant operation/service or to a deliberately coarse server boundary. Do not confuse route guards with rate limits: one answers who may enter a route, the other limits resource consumption. See [Rate Limiting](rate-limiting.md).

## Request context

A request context can contain a request ID, route ID, start time, and verified actor/tenant identifiers. Keep request-specific context in `event.locals` and/or `AsyncLocalStorage`, not mutable process-wide variables. Use a request-scoped context wrapper when nested service and adapter logs need the same metadata without passing it through every function. The Pino/`AsyncLocalStorage` implementation in [Logging](logging.md) assumes a Node.js runtime; use `event.locals` plus the edge platform's request-context facilities when deploying to an edge runtime. See [Logging](logging.md) for complete Pino, pretty-console, and hook examples.

If a request ID is accepted from a reverse proxy, trust it only when the header is overwritten by a known proxy. Otherwise generate an internal ID. Do not let arbitrary client headers choose log correlation identifiers.

## Startup `init`

Use the server `init` hook for one-time startup work that belongs to the process: validating required environment configuration, opening required shared resources, creating storage directories, or preparing adapters. Keep it idempotent and safe under build/prerender execution.

Do not use it as a substitute for a durable job scheduler in a horizontally scaled or serverless deployment. A timer created in each process runs once per process. Use a distributed scheduler, queue, or database lease when a task must run once across the deployment.

## Universal hooks

- `transport` serializes and reconstructs custom value types across supported framework boundaries. Keep codecs deterministic and compatible across deployments.
- `reroute` changes route resolution without changing the browser's visible URL. Keep it pure and avoid authorization or network side effects there.
- `handleFetch` customizes server-side `event.fetch` where necessary. Do not forward cookies or credentials to untrusted origins.

Use the public types from the installed SvelteKit release. In SvelteKit 3, some hook-related types are available from `@sveltejs/kit/hooks`; follow current imports rather than legacy snippets.

## Shutdown

Close shared resources and stop timers during graceful shutdown where the deployment runtime supports lifecycle signals. Avoid calling `process.exit()` before buffers, logs, transactions, and pool shutdown have completed. Respect the platform's shutdown deadline.
