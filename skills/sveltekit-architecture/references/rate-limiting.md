# Rate Limiting with `rate-limiter-flexible`

Use **`rate-limiter-flexible`** for application rate limiting. Do not introduce a second rate-limiter package for route handlers, authentication endpoints, or business operations.

The package provides atomic counters and a consistent `consume` API across in-memory and shared stores. Current store options include Redis/Valkey, PostgreSQL, Drizzle, MongoDB, MySQL, SQLite, DynamoDB, and others. Choose one store that matches the deployment; do not assume process memory is shared between server instances.

## Installation

```bash
npm install rate-limiter-flexible
```

For the Redis example below, use the Redis client already used by the application, or install `ioredis`:

```bash
npm install ioredis
```

`rate-limiter-flexible` includes TypeScript declarations. Do not add a separate `@types` package for it.

## Policy design

Create a distinct limiter for each policy, with a unique `keyPrefix` and explicit values for `points`, `duration`, and, where useful, `blockDuration`.

Common policies include:

- sign-in attempts by trusted client IP;
- sign-in attempts by a keyed digest of the normalized account identifier;
- sign-up, password reset, email/phone verification, invitation acceptance, and recovery-code attempts;
- expensive search, export, report generation, and file transformations;
- per-user write quotas for costly or abuse-prone actions;
- public API requests by API key or authenticated client.

Do not use one global counter for unrelated actions. A password-reset limit should not unexpectedly block a user from signing in. Use separate prefixes and policy values per operation.

For login, combine an IP-based limit with an account-identifier limit. Never let a single attacker lock out a victim solely by submitting requests for the victim's email address; design account-level limits and recovery UX carefully. Hash normalized identifiers with a server-only HMAC key before using them as store keys, so raw email addresses are not written into Redis keys or telemetry.

Consume points before credential verification or expensive work. A failed password check must still count. Reward or clear counters only after a successful event and according to the policy's semantics.

## Shared Redis limiter

Create clients and limiter instances once in server-only modules, not inside request handlers. Keep the Redis client and limiter configuration out of browser-facing code.

```ts
// src/lib/server/rate-limiters.server.ts
import Redis from 'ioredis';
import { RateLimiterRedis } from 'rate-limiter-flexible';
import { env } from '$env/dynamic/private';
import { logger } from '#lib/server/logger.server';

const redisUrl = env.REDIS_URL;
if (!redisUrl) throw new Error('REDIS_URL is required for distributed rate limiting');

export const redis = new Redis(redisUrl, {
  enableOfflineQueue: false,
  maxRetriesPerRequest: 1
});

redis.on('error', (error) => {
  logger.error({ err: error }, 'Rate-limit Redis client error');
});

export const signInByIp = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'auth:sign-in:ip',
  points: 10,
  duration: 60,
  blockDuration: 60
});

export const signInByAccount = new RateLimiterRedis({
  storeClient: redis,
  keyPrefix: 'auth:sign-in:account',
  points: 8,
  duration: 15 * 60,
  blockDuration: 15 * 60
});
```

The values above are examples, not universal security thresholds. Choose limits based on the action's cost, account recovery requirements, threat model, and observed traffic. Use the same Redis cluster for all instances that must enforce a shared quota.

## Consume limits with explicit outcomes

The library rejects `consume()` when the quota is exceeded. A store/network error is a different failure and must not be mistaken for an ordinary quota denial.

```ts
// src/lib/server/rate-limit.service.ts
import type { RateLimiterRedis } from 'rate-limiter-flexible';
import { logger } from '#lib/server/logger.server';

interface LimitRejection {
  msBeforeNext: number;
  remainingPoints: number;
}

function isLimitRejection(value: unknown): value is LimitRejection {
  return (
    typeof value === 'object' &&
    value !== null &&
    'msBeforeNext' in value &&
    typeof value.msBeforeNext === 'number'
  );
}

export type LimitOutcome =
  | { allowed: true }
  | { allowed: false; retryAfterMs: number };

export class RateLimitStoreUnavailableError extends Error {
  constructor(cause: unknown) {
    super('Rate limiting is unavailable', { cause });
    this.name = 'RateLimitStoreUnavailableError';
  }
}

export async function consumeLimit(
  limiter: Pick<RateLimiterRedis, 'consume'>,
  key: string,
  operation: string
): Promise<LimitOutcome> {
  try {
    await limiter.consume(key);
    return { allowed: true };
  } catch (error) {
    if (isLimitRejection(error)) {
      return { allowed: false, retryAfterMs: error.msBeforeNext };
    }

    logger.error({ err: error, operation }, 'Rate-limit store unavailable');
    // Fail closed for protected operations. A caller may map this typed
    // infrastructure error to a controlled 503 response.
    throw new RateLimitStoreUnavailableError(error);
  }
}
```

Adapt the limiter input type to the exact limiter class used in the project (Redis, Drizzle, PostgreSQL, or another supported store). Keep the quota-rejection check separate from storage-failure handling.

## Use it inside the owning service

Rate limits belong at the operation boundary, not only in a page or button. A caller must not bypass the limit by switching from a browser form to an API endpoint or another transport.

```ts
// src/lib/server/services/auth.service.ts
import { createHmac } from 'node:crypto';
import { env } from '$env/dynamic/private';
import { signInByAccount, signInByIp } from '#lib/server/rate-limiters.server';
import { consumeLimit } from '#lib/server/rate-limit.service';

const rateLimitKeySecret = env.RATE_LIMIT_KEY_SECRET;
if (!rateLimitKeySecret) throw new Error('RATE_LIMIT_KEY_SECRET is required');

function accountKey(email: string): string {
  return createHmac('sha256', rateLimitKeySecret)
    .update(email.trim().toLowerCase())
    .digest('hex');
}

export const AuthService = {
  async signIn(input: { email: string; password: string; ip: string }) {
    const [ipLimit, accountLimit] = await Promise.all([
      consumeLimit(signInByIp, input.ip, 'auth.sign-in.ip'),
      consumeLimit(signInByAccount, accountKey(input.email), 'auth.sign-in.account')
    ]);

    const blocked = [ipLimit, accountLimit]
      .filter((result) => !result.allowed)
      .map((result) => result.allowed ? 0 : result.retryAfterMs);

    if (blocked.length > 0) {
      return {
        kind: 'rate-limited' as const,
        retryAfterMs: Math.max(...blocked)
      };
    }

    // Credentials are checked only after all counters have been consumed.
    return verifyCredentials(input.email, input.password);
  }
};
```

`verifyCredentials` is illustrative: call the application's actual Better Auth flow or credential service. Do not duplicate credential verification in the limiter helper.

The account key uses an HMAC rather than raw email. Keep `RATE_LIMIT_KEY_SECRET` stable across instances and rotate it deliberately; changing it resets the effective account-key namespace.

## Map a denial to HTTP 429

Map the expected `rate-limited` service outcome at the transport boundary. Round the retry interval up to at least one second and provide a `Retry-After` header.

```ts
function rateLimitedResponse(retryAfterMs: number): Response {
  const retryAfterSeconds = Math.max(1, Math.ceil(retryAfterMs / 1000));

  return Response.json(
    { error: 'too_many_requests' },
    {
      status: 429,
      headers: { 'Retry-After': String(retryAfterSeconds) }
    }
  );
}
```

Do not expose which account-specific limiter was reached. Use a generic client response and record safe policy identifiers in structured logs.

## Storage and failure policy

- **Production with multiple instances:** use Redis/Valkey or another shared supported store. A per-process memory counter is not a shared quota.
- **Local development and isolated unit tests:** `RateLimiterMemory` is useful, but label it clearly and never mistake it for production enforcement.
- **Store outage:** decide per operation whether to fail closed, use an explicitly configured insurance limiter, or defer the operation. For sign-in, password reset, verification, and expensive operations, do not silently fail open.
- **Insurance limiter:** it is process-local when configured with `RateLimiterMemory`; it can soften a store outage but cannot guarantee a deployment-wide quota. Use it only with an explicit, reviewed policy.
- **Proxy addresses:** use `event.getClientAddress()` only after configuring the adapter and trusted proxy chain correctly. Never parse an arbitrary `X-Forwarded-For` header supplied by a client.
- **Privacy:** never place raw email, phone number, session token, or API secret in limiter keys or logs.
- **Concurrency:** prefer atomic store-backed implementations. Do not use a non-atomic limiter for security-sensitive counters.

## Tests

Test: allowed requests, over-limit rejection, `Retry-After`, independent `keyPrefix` policies, account/IP multi-dimensional rules, counter reward/reset policy, Redis/store failure behavior, and multiple application instances using the same store. Use a dedicated test namespace or isolated test Redis; do not share counters with development or production.

## References

- [rate-limiter-flexible package and README](https://www.npmjs.com/package/rate-limiter-flexible)
- [Redis integration](https://github.com/animir/node-rate-limiter-flexible/wiki/Redis)
- [Options](https://github.com/animir/node-rate-limiter-flexible/wiki/Options)
- [API methods and RateLimiterRes](https://github.com/animir/node-rate-limiter-flexible/wiki/API-methods)
