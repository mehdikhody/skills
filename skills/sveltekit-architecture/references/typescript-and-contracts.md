# TypeScript, Contracts, and Error Modeling

## Prefer explicit data and straightforward modules

- Use strict TypeScript and preserve inference from the source of truth.
- Prefer functions, closures, discriminated unions, and typed module objects over inheritance trees.
- Export stable PascalCase domain objects where that improves discovery, for example `OrderDomain`, `OrderPolicy`, `OrderQuery`, and `OrderService`.
- Use classes for stateful adapters or objects with a meaningful lifecycle, not as a default wrapper around every module.
- Avoid broad `any`, unsafe casts, and redundant wrapper types. Use `satisfies` for fixture-like values that must conform to a real contract.
- Keep one canonical `#lib/*` subpath alias when the project uses it; avoid aliases that point to the same directory through different names.

## Boundary schemas

Place reusable input and client-safe output contracts in `#lib/schema/` (or the project's existing schema directory). Zod v4 is a suitable default when already installed, but use the validator already adopted by the project.

```ts
import { z } from 'zod';

export const OrderIdSchema = z.uuid();
export const PlaceOrderSchema = z.object({
  organizationId: z.uuid(),
  items: z.array(z.object({
    productId: z.uuid(),
    quantity: z.number().int().positive().max(100)
  })).min(1).max(100)
});

export const OrderSummarySchema = z.object({
  id: z.uuid(),
  status: z.enum(['draft', 'placed', 'cancelled']),
  totalCents: z.number().int().nonnegative(),
  createdAt: z.iso.datetime()
});

export type PlaceOrderInput = z.infer<typeof PlaceOrderSchema>;
export type OrderSummary = z.infer<typeof OrderSummarySchema>;
```

Validate untrusted values when they enter the application: form bodies, remote arguments, URL parameters, webhook payloads, environment variables, uploaded metadata, and external API responses. TypeScript types do not validate runtime input.

Never return a raw ORM row merely because its inferred type is convenient. Project an explicit DTO and validate it where the boundary or risk warrants it. Exclude password hashes, secrets, internal notes, provider tokens, and fields that the client has no reason to receive.

## Expected outcomes vs. unexpected exceptions

Represent normal business outcomes in a discriminated union or a `Result` type. Throw for unexpected infrastructure defects, violated assumptions, and programmer errors.

```ts
export type PlaceOrderOutcome =
  | { kind: 'placed'; orderId: string }
  | { kind: 'unauthenticated' }
  | { kind: 'missing' }
  | { kind: 'forbidden' }
  | { kind: 'invalid'; reason: 'empty-order' | 'quantity-limit' }
  | { kind: 'conflict'; reason: 'stock-changed' | 'duplicate-request' };
```

Choose one error approach per application boundary. A compact union is enough for simple use cases. A library such as `neverthrow` can help compose asynchronous pipelines when the codebase consistently uses `Result<T, E>` and `ResultAsync<T, E>`. Do not mix thrown control-flow signals from SvelteKit (`error`, `redirect`, validation helpers) into generic promise-to-result conversion without preserving and rethrowing those signals.

Map internal failures to transport responses in one place. Do not expose SQL text, stack traces, raw provider messages, or implementation details in user-facing messages.

## Retry policy

Retry only failures that are known to be transient and operations that are safe to repeat. Use a finite attempt count, exponential backoff, jitter, and a deadline. Do not retry validation, authorization, uniqueness, or business-rule failures.

A timeout on a consequential provider request means the outcome may be unknown. Before repeating it, query provider state or use a stable idempotency key. Retrying an operation is not a substitute for idempotency.

## Money, time, and identifiers

- Store money in integer minor units or a domain-specific decimal representation; never use floating point for financial totals.
- Pass `now`, generated IDs, and other nondeterministic inputs into pure domain functions rather than reading global time or randomness inside them.
- Normalize timestamps to an explicit time-zone policy; persist instants, and format them for the user's locale at the presentation boundary.
- Prefer opaque IDs generated and validated by the server. Do not treat an unguessable ID as authorization.
