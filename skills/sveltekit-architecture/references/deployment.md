# Runtime Configuration, Adapters, and Operations

## Choose the adapter for the deployment target

The SvelteKit adapter determines how the build is packaged for the runtime. Choose from the currently supported adapter for the host: Node server, Bun, static output, or a platform-specific serverless/edge adapter. Do not assume all Node APIs, connection pooling, filesystem operations, long-lived sockets, or background workers work on every target.

Check the official [adapter documentation](https://svelte.dev/docs/kit/adapters) and the specific adapter's deployment notes. Verify the actual runtime and platform limits before choosing architecture based on local development behavior.

## Environment variables

- Keep secrets in server-only environment accessors or validated startup configuration.
- Use static environment variables for build-time constants and dynamic private variables where runtime injection is needed.
- Validate required values at startup and fail fast with a clear server-side error.
- Never expose private variables through `PUBLIC_` prefixes or serialize them into `load` data.
- Keep separate development, test, staging, and production credentials.
- Do not use non-null assertions as a substitute for validation.

A `getEnv()` function that parses the required environment once can centralize configuration. Avoid importing a server environment module from client-shared code.

## Startup and shutdown

Initialize shared DB pools, adapters, and required storage paths once per process. Ensure startup can run safely during deployment/build phases where the framework may evaluate modules without a live runtime. Keep startup functions idempotent.

Close pools and stop timers on graceful shutdown where the platform supports lifecycle hooks. Do not rely on process signals in runtimes that do not expose them.

## Background work

A timer created in `hooks.server.ts` or `init` runs independently in every server process. It is not a cluster-wide scheduler. Use a dedicated worker, external scheduler, database lease, or queue for tasks that must run once across many instances. Persist work that must survive deploys.

## Health endpoints

Expose a minimal health endpoint suitable for the load balancer. Separate liveness (“the process can respond”) from readiness (“required dependencies are usable”) when the platform supports both. Do not leak database URLs, versions with known vulnerabilities, environment details, or detailed provider failures in public health responses.

## Static and SPA output

Use static output only when every required route and data dependency can be served without a server at runtime. Private data, session-based authorization, webhooks, local storage, and long-lived server connections require a server-capable runtime or a separately designed API. An SPA fallback does not make server-only code run in a static deployment.
