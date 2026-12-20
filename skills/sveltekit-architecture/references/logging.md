# Logging, Request Context, Hooks, and Pretty Console Output

## Use structured server logging

Use **Pino** for server-side structured logs. Keep the logger in a server-only module and use request-scoped child loggers for services, queries, adapters, and hooks. In production, emit structured JSON to the platform's log collector. During local development, use `pino-pretty` for readable, colored console output. The `AsyncLocalStorage` example below assumes a Node.js server runtime; on an edge runtime, use request-scoped `event.locals` and the platform's supported context mechanism instead.

Install:

```bash
npm install pino
npm install -D pino-pretty
```

If the deployment bundler requires transports to be externalized, configure that in the adapter/bundler setup. Do not ship development-only pretty formatting as the production log pipeline.

## Logger configuration

```ts
// src/lib/server/logger.server.ts
import pino from 'pino';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';

type LogLevel = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace' | 'silent';
const allowedLevels = new Set<LogLevel>([
  'fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'
]);
const configuredLevel = env.LOG_LEVEL as LogLevel | undefined;
const logLevel: LogLevel = configuredLevel && allowedLevels.has(configuredLevel)
  ? configuredLevel
  : dev ? 'debug' : 'info';

export const logger = pino({
  name: 'sveltekit-app',
  level: logLevel,
  base: {
    service: 'web'
  },
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'headers.authorization',
      'headers.cookie',
      'password',
      '*.password',
      'accessToken',
      'refreshToken',
      'sessionToken',
      'apiKey',
      'secret',
      'recoveryCode'
    ],
    censor: '[REDACTED]'
  },
  ...(dev
    ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
            ignore: 'pid,hostname',
            levelFirst: true,
            singleLine: false
          }
        }
      }
    : {})
});
```

`pino-pretty` turns structured development records into readable console lines, including timestamps and colored levels. Production remains JSON so log processors can query fields reliably.

Example development output (format is illustrative):

```text
[2026-12-20 10:14:32.418 +0100] INFO (sveltekit-app): request completed
    requestId: "9bf..."
    method: "POST"
    routeId: "/(app)/orders"
    status: 201
    durationMs: 42.8
[2026-12-20 10:14:32.421 +0100] INFO (sveltekit-app): order placed
    requestId: "9bf..."
    actorId: "usr_..."
    orderId: "ord_..."
```

Do not build log lines by concatenating sensitive values into strings. Put searchable fields in the log object and keep the message short.

## Request-scoped context

Use `AsyncLocalStorage` to make request metadata available to nested code without passing it through every service method. The context is created once per request and is not shared between concurrent requests.

```ts
// src/lib/server/log-context.server.ts
import { AsyncLocalStorage } from 'node:async_hooks';
import { logger } from './logger.server';

export interface RequestLogContext {
  requestId: string;
  method: string;
  routeId: string;
  actorId?: string;
  tenantId?: string;
}

const storage = new AsyncLocalStorage<RequestLogContext>();

export function withRequestLogContext<T>(
  context: RequestLogContext,
  callback: () => T
): T {
  return storage.run(context, callback);
}

export function getRequestLogger() {
  return logger.child(storage.getStore() ?? {});
}

export function setActorLogContext(input: {
  actorId?: string;
  tenantId?: string;
}) {
  const context = storage.getStore();
  if (!context) return;

  if (input.actorId) context.actorId = input.actorId;
  if (input.tenantId) context.tenantId = input.tenantId;
}
```

Only attach opaque internal identifiers and safe metadata. Never put passwords, tokens, raw session cookies, full email addresses, or private user content into the context.

## Request hook and authentication enrichment

The first hook creates the request context. Later hooks and services can then use `getRequestLogger()`.

```ts
// src/lib/server/hooks/request-context.hook.ts
import { randomUUID } from 'node:crypto';
import type { Handle } from '@sveltejs/kit';
import { withRequestLogContext, getRequestLogger } from '#lib/server/log-context.server';

export const requestContextHandle: Handle = async ({ event, resolve }) => {
  const requestId = randomUUID();
  const startedAt = performance.now();

  event.locals.requestId = requestId;

  return withRequestLogContext(
    {
      requestId,
      method: event.request.method,
      routeId: event.route.id ?? 'unmatched'
    },
    async () => {
      const response = await resolve(event);
      response.headers.set('x-request-id', requestId);

      getRequestLogger().info(
        {
          status: response.status,
          durationMs: Number((performance.now() - startedAt).toFixed(1))
        },
        'request completed'
      );

      return response;
    }
  );
};
```

After authentication has been resolved, enrich the request context with safe actor identifiers:

```ts
// inside the auth hook, after verifying the session
import { setActorLogContext } from '#lib/server/log-context.server';

if (event.locals.user) {
  setActorLogContext({
    actorId: event.locals.user.id,
    tenantId: event.locals.user.organizationId
  });
}
```

Do not trust arbitrary client-provided request IDs. Generate the identifier internally unless the application is behind a known proxy that overwrites the forwarded correlation header.

## Hook composition and error hook

Keep `src/hooks.server.ts` as a composition root. The request context hook must wrap the auth hook, and the auth hook must run before `svelte-guard` route guards that read `event.locals`.

```ts
// src/hooks.server.ts
import { sequence } from '@sveltejs/kit/hooks';
import type { HandleServerError } from '@sveltejs/kit';
import { createGuardHook } from 'svelte-guard';
import { requestContextHandle } from '#lib/server/hooks/request-context.hook';
import { authHandle } from '#lib/server/hooks/auth.hook';
import { getRequestLogger } from '#lib/server/log-context.server';

const routeGuardHandle = createGuardHook(
  import.meta.glob('./routes/**/-guard.{ts,js}')
);

export const handle = sequence(
  requestContextHandle,
  authHandle,
  routeGuardHandle
);

export const handleError: HandleServerError = ({ error, event, status }) => {
  getRequestLogger().error(
    {
      err: error,
      status,
      requestId: event.locals.requestId
    },
    'unhandled server error'
  );

  return { message: 'An unexpected error occurred' };
};
```

Use the exact hook/error types from the installed SvelteKit version. Extend `App.Locals` with `requestId` and the application's authenticated actor type in `src/app.d.ts`.

Expected business outcomes (not-found, forbidden, validation, conflict, rate-limited) should be mapped intentionally and should not be logged as unhandled exceptions. `handleError` is for unexpected failures. Avoid logging the same exception in every layer; log it once at the boundary that has the useful request/operation context.

## Logger use in services and adapters

```ts
import { getRequestLogger } from '#lib/server/log-context.server';

export async function placeOrder(input: PlaceOrderInput) {
  const log = getRequestLogger();

  // Perform authorization, domain validation, transaction, and writes.
  const order = await createOrder(input);

  log.info({ orderId: order.id, itemCount: input.items.length }, 'order placed');
  return { kind: 'placed' as const, orderId: order.id };
}
```

For a provider failure:

```ts
try {
  await paymentAdapter.capture(payment);
} catch (error) {
  getRequestLogger().error(
    { err: error, provider: 'payments', operation: 'capture', paymentId: payment.id },
    'payment provider request failed'
  );
  throw error;
}
```

Do not log every successful SQL query or every internal helper call. Log meaningful operation boundaries, decisions worth investigating, and failures with enough safe context to diagnose them.

## Error and security logging

- Do not log full request bodies by default.
- Redact passwords, cookies, authorization headers, API keys, tokens, recovery codes, payment data, and private user content.
- Log unexpected failures with stable category, operation, route ID, request ID, and original cause.
- Avoid logging expected `404`, `403`, or validation outcomes as application crashes.
- Record security-relevant events (repeated failed sign-in, sensitive permission denial, suspicious webhook signature) according to retention and access policy.
- Never expose stack traces, SQL, provider secrets, or internal exception messages to browser responses.

## Audit events

Operational logs answer “what did the system do?” Audit events answer “who changed which protected resource, when, and through which operation?” Keep an audit table or durable audit stream for actions that require accountability.

A useful audit record includes actor ID, action, resource type/ID, timestamp, request/correlation ID, and a carefully selected before/after summary. Do not store unnecessary sensitive payloads. Write audit rows in the same transaction as the protected mutation when audit completeness is a requirement.

## References

- [Pino documentation](https://getpino.io/)
- [Pino pretty](https://github.com/pinojs/pino-pretty)
- [SvelteKit hooks](https://svelte.dev/docs/kit/hooks)
