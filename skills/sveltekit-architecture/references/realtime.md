# Realtime Events and Live Reads

## Separate event delivery from live query semantics

A backend event bus distributes facts such as `order.placed`, `order.cancelled`, or `notification.created`. A live query produces a current, authorized view of data. Do not make the browser's event payload the source of truth for sensitive domain state; use events to trigger a refresh or deliver a carefully scoped update.

## Typed event model

Define a closed event union with the minimum fields required by subscribers:

```ts
export type AppEvent =
  | { type: 'order.changed'; organizationId: string; orderId: string; revision: number }
  | { type: 'notification.created'; userId: string; notificationId: string }
  | { type: 'inventory.changed'; organizationId: string; productIds: string[] };
```

Keep payloads small. Avoid secrets, full database rows, or data the subscriber may no longer be allowed to see. Include tenant/user scope so adapters can filter fan-out.

Use an adapter interface if the transport may vary by environment: an in-memory implementation for tests/single-process development and PostgreSQL `LISTEN`/`NOTIFY` or a dedicated broker for multi-instance production. PostgreSQL notifications have payload-size limits and should generally carry identifiers or compact invalidation hints, not complete records.

## PostgreSQL LISTEN/NOTIFY

A robust multi-instance design is:

1. The application writes the domain change and an event/outbox row in the same database transaction when reliable delivery matters.
2. A worker or notifier publishes a compact notification after commit.
3. Each application instance maintains a listener connection and forwards events to its local subscribers.
4. On reconnect, subscribers resynchronize from durable state or an event cursor rather than assuming no events were missed.

`NOTIFY` is not a durable queue. It can wake workers, but use an outbox table or a durable broker when events must survive downtime, retries, or process restarts. Add reconnect backoff, listener health monitoring, and cleanup when subscribers disconnect.

## `query.live`

When Remote Functions are enabled, `query.live` can provide a reactive read backed by server-side dependency tracking. It is an experimental framework feature; isolate it behind a narrow remote module and verify its current API before implementation.

For a live query:

- Define a clear subscriber scope (user, tenant, project, or resource).
- Perform the same visibility and authorization checks as a normal query. For a stream tied to a user session, resolve the current session from trusted request headers at subscription time and again when access must be revalidated; do not rely on a user ID captured when the page first rendered.
- Revalidate identity and permissions for subsequent updates, not only the initial subscription.
- Subscribe before the first read or use a cursor/revision handshake so an update cannot be lost between the initial snapshot and subscription. The client should receive a coherent initial snapshot plus a known revision, then only apply later revisions; if a gap is detected, fetch the canonical snapshot again.
- Return a client-safe projection, not raw database rows.
- Avoid one event subscription per list item when a section-level subscription can cover the page.
- Clean up listeners on unmount, session expiry, or scope change.

If the live-query primitive cannot re-check access or handle reconnects predictably, use a simpler polling or explicit refresh strategy instead.

## HTTP/2 and local development

Streaming transports and multiple simultaneous subscriptions can behave differently under HTTP/1.1 and HTTP/2. If the app's chosen live transport requires multiplexing, configure a local HTTPS/HTTP/2 development server with trusted local certificates. Treat this as a transport-specific requirement, not a universal SvelteKit requirement. Test the actual adapter, reverse proxy, browser, and production path.

## Consistency and ordering

Include a monotonically increasing revision, sequence, or timestamp where consumers need to detect out-of-order updates. Design for duplicate delivery. The consumer should be able to re-fetch canonical state after gaps, reconnects, or schema changes.
