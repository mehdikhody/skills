# Backend Unit and Database Integration Testing

## Test the layer that decides the result

| Layer | Test setup | Verify |
|---|---|---|
| Domain | Pure Node/Vitest | Calculations, state transitions, invariants, boundary values |
| Policy | Pure Node/Vitest | Actor/resource/action combinations, visibility rules |
| Query | Test PostgreSQL | SQL predicates, constraints, projections, ordering, guarded mutations |
| Service | Test PostgreSQL | Transaction scope, outcomes, rollback, authorization sequence, side effects |
| Adapter | Fake server or controlled integration | Provider mapping, timeouts, retries, idempotency, payload validation |

## Domain and policy tests

Test the complete decision table, not just the happy path. Include boundary values, malformed combinations that reach the domain after schema validation, and actor/resource relationships. Keep each test's data local and type it with `satisfies` against a real type where practical.

```ts
const owner = {
  id: 'user-1',
  organizationId: 'org-1',
  permissions: []
} satisfies Actor;

const order = {
  id: 'order-1',
  ownerId: 'user-1',
  organizationId: 'org-1',
  status: 'placed'
} satisfies OrderForPolicy;
```

Do not centralize unrelated test data in sprawling global fixture files. Use small helper factories inside the test file when setup is repeated within that suite.

## Test PostgreSQL integration

Use a dedicated database created for tests. Never point test cleanup at the development or production database. Run real migrations against the test DB so tests exercise actual indexes, foreign keys, check constraints, and defaults.

Test:

- query tenant/visibility scopes for every actor category;
- page query and total count use the same filter;
- deterministic ordering and pagination boundaries;
- guarded updates return conflict when a state predicate no longer matches;
- uniqueness and foreign-key errors map correctly;
- a failed operation rolls back all writes;
- after-commit callbacks do not run on rollback;
- callbacks run only after successful outer commit;
- nested transaction/savepoint failures do not leave stale callbacks;
- outbox rows are committed atomically with the business change.

## Service operation tests

Assert expected outcomes for unauthenticated, missing, forbidden, invalid, conflict, rate-limited, and successful cases as applicable. Test service calls from more than one transport entry point if the same operation can be triggered by an HTTP route, a remote, a webhook, or a job.

Test that a stale authorization read cannot lead to an unauthorized write. Use concurrency tests or direct guarded-write tests where the race is important.

## Test cleanup and determinism

Use unique identifiers or isolated schemas/databases per worker. Avoid depending on test execution order. Close database clients and background listeners. Do not use `--force` schema pushes as a substitute for migrations. Keep test startup explicit and fail immediately if the target database is not unmistakably a test database.
