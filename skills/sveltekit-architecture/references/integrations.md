# External Integrations, Adapters, and Webhooks

## Keep providers behind application interfaces

Do not let provider SDKs, vendor-specific response types, secrets, and error codes leak into domain or UI code. Define a narrow adapter interface using the application's terminology and create an implementation for each required environment.

```ts
export interface SmsAdapter {
  send(input: { to: string; body: string; idempotencyKey: string }): Promise<{
    providerMessageId: string;
  }>;
}

export class ConsoleSmsAdapter implements SmsAdapter {
  async send(input: { to: string; body: string }) {
    console.info('SMS preview', { to: maskPhone(input.to), body: '[redacted]' });
    return { providerMessageId: `dev-${crypto.randomUUID()}` };
  }
}
```

Use environment-based factories to select a real, fake, or console implementation. Fail fast when a required production credential is missing. Do not silently fall back to a fake provider in production.

## Reliability classes

Classify each integration by consequence:

- **Best effort:** analytics or a non-critical alert. Dispatch after the database commit, log failure, and retry only if useful.
- **Must deliver:** payment capture, provisioning, legally required communication, or another action whose completion is part of the business operation. Record an outbox command in the same transaction and let a durable worker deliver it.

An outbox record should include a stable ID, operation/entity reference, provider command, idempotency key, attempt count, next-attempt time, and delivery status. Workers need claim/lease semantics so multiple instances do not process the same row concurrently. Make handler execution safe when a worker crashes after the provider succeeds but before the DB marks the row delivered.

## Timeouts and retries

Set explicit connection and request timeouts. Retry only transient network failures, throttling, or documented provider errors. Respect `Retry-After` when supplied. Apply bounded exponential backoff with jitter and a maximum age/dead-letter path.

A timeout does not prove a provider failed to execute the request. Before repeating a consequential operation, query provider state or reuse the same idempotency key. Never generate a new idempotency key for each attempt of the same business operation.

## Webhooks

Treat webhook requests as untrusted input. Verify the provider signature over the exact raw body using constant-time comparison where applicable. Check timestamp/replay windows, content type, body size, and expected event type. Validate the payload after signature verification.

Persist a provider event ID with a unique constraint before applying effects. This makes duplicate delivery safe. Process the event through the same service method used by other entry points. Respond promptly according to the provider's retry contract; use a durable job for slow processing.

Do not use a webhook URL secret as the only verification method when the provider offers signed payloads. Do not trust a provider-supplied user or tenant ID until the event is cryptographically verified and mapped to an existing internal relationship.

## External control panels and token caching

For provider APIs that issue bearer tokens, centralize token acquisition and refresh in the adapter. Cache tokens with a safety margin before expiry and use a single-flight promise so concurrent requests do not all refresh simultaneously. Handle 401 refresh once, then fail safely rather than retrying forever.

## Development and test drivers

Provide deterministic fakes for tests. A fake should expose the behavior needed to assert success, failure, timeout, duplicate delivery, and retry—not an overly broad simulation of the vendor. Never let a development adapter accidentally send real messages or charge real accounts.
