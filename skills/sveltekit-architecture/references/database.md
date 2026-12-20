# PostgreSQL and Drizzle Persistence

## Drizzle Kit configuration

Keep the migration schema explicit and narrow. For a PostgreSQL project, a typical `drizzle.config.ts` points to the application-owned table files and a version-controlled migration directory:

```ts
import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/lib/server/db/tables/*.table.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL!
  }
});
```

Load and validate `DATABASE_URL` before invoking the config in scripts. Vite does not automatically make every `.env` value available to arbitrary Node scripts. If a standalone script needs `.env`, load it conditionally only when the process environment has not already supplied the value; never overwrite explicit CI or deployment configuration.

## Schema ownership

Use application-owned Drizzle table definitions. A useful convention is one `*.table.ts` file per table, exporting a PascalCase name such as `UserTable` or `OrderTable`, plus inferred `Select` and `Insert` types.

```ts
import { index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const OrderTable = pgTable(
  'orders',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    organizationId: uuid('organization_id').notNull(),
    ownerId: uuid('owner_id').notNull(),
    totalCents: integer('total_cents').notNull(),
    status: text('status').$type<'draft' | 'placed' | 'cancelled'>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
  },
  (table) => [index('orders_org_created_idx').on(table.organizationId, table.createdAt)]
);

export type OrderRow = typeof OrderTable.$inferSelect;
export type NewOrderRow = typeof OrderTable.$inferInsert;
```

Use foreign keys, unique constraints, check constraints, and indexes to enforce invariants at the database layer where possible. Application validation improves feedback but cannot replace database constraints under concurrency.

## Query objects

Keep SQL in query modules. Use explicit projections for client-bound data. Give list queries a deterministic order with a unique tie-breaker, and apply the visibility scope before pagination and before counting.

```ts
const visibleOrderScope = (organizationId: string, actorId: string) =>
  and(
    eq(OrderTable.organizationId, organizationId),
    or(eq(OrderTable.ownerId, actorId), eq(OrderTable.status, 'placed'))
  );

export const OrderQuery = {
  async listVisible(organizationId: string, actorId: string, limit: number, offset: number) {
    return currentDb()
      .select({
        id: OrderTable.id,
        status: OrderTable.status,
        totalCents: OrderTable.totalCents,
        createdAt: OrderTable.createdAt
      })
      .from(OrderTable)
      .where(visibleOrderScope(organizationId, actorId))
      .orderBy(desc(OrderTable.createdAt), desc(OrderTable.id))
      .limit(limit)
      .offset(offset);
  }
};
```

The sample scope is illustrative; the application policy and SQL predicate must encode the same visibility rule. Apply the same predicate to page rows, total count, exports, aggregates, and live reads. In multi-tenant applications, tenant isolation is part of every relevant query, not a filter added only in the UI.

## Guarded writes

A policy check can become stale between the read and the write. Repeat critical ownership and state predicates inside the SQL `WHERE` clause, then inspect `RETURNING` to determine whether the update actually happened.

```ts
const rows = await currentDb()
  .update(PostTable)
  .set({ published: true })
  .where(and(
    eq(PostTable.id, postId),
    eq(PostTable.authorId, actorId),
    eq(PostTable.published, false)
  ))
  .returning({ id: PostTable.id });

const updated = rows.length === 1;
```

No returned row may mean the record disappeared, ownership changed, or its state changed. The service should map that to a safe outcome consistent with the application's non-disclosure policy.

## Transaction ownership

A service should own the transaction for one business operation. Queries should participate in the current transaction rather than opening unrelated transactions. One possible implementation uses `AsyncLocalStorage` to hold the active Drizzle transaction executor, with `currentDb()` returning the transaction or root client.

If nested service calls are supported, use database savepoints or a clearly documented nested-transaction policy. Test rollback behavior, error mapping, and transaction-context propagation. Do not assume that `AsyncLocalStorage` alone provides atomicity.

For post-commit callbacks:

- Queue callbacks during the transaction.
- Discard callbacks registered by a failed nested scope when that scope rolls back.
- Run callbacks only after the outermost commit succeeds.
- Catch and log callback failures separately; never report the already-committed business operation as rolled back because an after-commit callback failed.
- Use a transactional outbox instead of an in-memory callback when delivery must survive process failure.

Translate database errors into a small internal error model. Map only known SQLSTATE cases to expected conflicts; preserve the original cause in server logs without exposing it to clients.

## Ambient transaction context

For applications that need many query methods to participate in the service-owned transaction without passing a `tx` parameter through every call, an `AsyncLocalStorage` context can hold the active Drizzle executor. A small DB module can expose:

- `db`: the root Drizzle client;
- `currentDb()`: the active transaction executor when inside a service transaction, otherwise `db`;
- `withTx(fn)`: opens a transaction and runs the use case in that context;
- `afterCommit(fn)`: queues work until the outermost transaction commits.

If nested service methods are allowed, nested `withTx` calls must use savepoints (or the project must explicitly prohibit nested transactions). A failed nested scope must roll back only its own writes and discard callbacks registered inside that scope. A failed outer scope must roll back all writes and discard the whole callback queue. Test these semantics with a real PostgreSQL database; do not rely on a mock transaction object.

When the application uses `neverthrow`, one implementation can treat an `Err` result as a rollback signal. Keep that mechanism private to the DB module, and ensure the returned `Err` is not converted into a generic DB failure. Catch failures from after-commit callbacks separately: commit has already happened, so callback failure must be logged/retried without telling the caller that the transaction rolled back.

## Connection and environment configuration

Create a single DB client per application process where the deployment model supports it. Read credentials from server-only environment modules or validated startup configuration. Do not fall back silently to a production URL when tests run.

For scripts that run outside Vite, load `.env` explicitly only when the script environment has not already supplied the required variables. Make the test database URL separate and unmistakable.

## Migration discipline

1. Generate a migration, then inspect the SQL before applying it.
2. Treat a generated `DROP` plus `ADD` as data loss until proven otherwise; use a rename migration where appropriate.
3. For a required column on existing rows, add it nullable, backfill it, then enforce `NOT NULL`.
4. Test migrations against an empty database and a representative prior-schema snapshot.
5. Back up before destructive production changes and use a deployment sequence that remains compatible with the currently running application.
6. Keep schema drift out of production by applying reviewed migrations, not an unreviewed schema push.
