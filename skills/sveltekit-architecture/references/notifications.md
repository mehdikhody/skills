# Notifications

## Separate durable inbox state from delivery channels

An in-app notification is durable application data. A toast, email, SMS, or push message is a delivery channel. Model them separately so a transient provider outage does not erase the user's notification history.

A typical notification record contains:

- stable notification ID
- recipient user ID and optional tenant ID
- type/category and safe payload or resource reference
- creation time and optional read time
- optional deduplication key

Keep payloads minimal and validate them by notification type. Prefer a reference to a resource that is re-authorized when opened over copying sensitive content into the notification row.

## Service workflow

The business service decides whether a notification should exist. Insert the inbox row inside the business transaction when it is part of the operation's durable result. Publish a live badge/toast event only after commit.

For external delivery:

- best-effort email/SMS may be queued after commit when delivery is not required for operation success;
- required delivery should create an outbox record in the same transaction;
- a worker claims pending records, sends with a stable idempotency key, records attempts, applies bounded backoff, and marks success only after provider acknowledgment.

Do not send email or SMS before the transaction commits. Otherwise a rolled-back operation may still notify the user about a change that never happened.

## Read and update rules

Scope all inbox queries by the authenticated recipient. Mark-read mutations must also be scoped by recipient and guarded against stale state. Provide pagination with deterministic ordering and a useful unread count. Avoid loading every historical notification to compute a badge.

## UI behavior

- Announce meaningful new notifications without repeatedly interrupting screen-reader users.
- Make read/unread state visible and keyboard accessible.
- Preserve a durable notification center even if toast delivery is missed.
- Avoid showing sensitive details in browser notifications or on lock screens unless the user opted in.
- Ensure dismissing a toast does not imply the durable inbox record was deleted or read unless that is the intended product behavior.
