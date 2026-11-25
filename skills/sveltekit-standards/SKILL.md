---
name: sveltekit-standards
description: "Full-stack and backend working standards for SvelteKit 3 apps across any agent harness or model. Extends svelte-standards and standards with backend sv add-ons (drizzle, better-auth, adapter-node, remoteFunctions), subpath imports (#lib/*, #db, #db/*, #services/*), composed hooks, form() for every form, query.live with a change-event bus for live data, one-file-per-table Drizzle schema, server-only better-auth flows, CASL permissions, and strict 6-layer architecture (Remote -> Service -> Query -> DB). Read before writing, editing, or reviewing any SvelteKit code."
---

# SvelteKit architecture & backend standards

@.agents/skills/svelte-standards/SKILL.md

This skill extends [`svelte-standards`](../svelte-standards/SKILL.md) (and [`standards`](../standards/SKILL.md)) with SvelteKit 3 backend tooling and strict layered architecture. Follow it whenever you write, edit, or review code in a SvelteKit project.

## Backend stack & `sv` add-ons

When adding or configuring backend capabilities in a SvelteKit project:

- **`sv` add-ons**:
  - `npx sv add "sveltekit-adapter=adapter:node"`
  - `npx sv add "experimental=features:async,remoteFunctions"`
  - `npx sv add enhanced-img`
  - Database (when used): `npx sv add "drizzle=database:postgresql+postgresql:postgres.js+docker:no"`, `"drizzle=database:mysql+mysql:mysql2+docker:no"`, or `"drizzle=database:sqlite+sqlite:better-sqlite3"`
  - Auth (when used): `npx sv add "better-auth=demo:none"`
- **Core libraries**:
  - Always: `npm i neverthrow zod pino rotating-file-stream` and `npm i -D pino-pretty`
  - With roles/permissions (hard-coded or database): `npm i @casl/ability`
- **Subpath imports in `package.json` `"imports"`** (always imported with the `.ts` file extension):
  ```json
  "#lib": "./src/lib",
  "#lib/*": "./src/lib/*",
  "#db": "./src/lib/server/db/index.ts",
  "#db/*": "./src/lib/server/db/*",
  "#services/*": "./src/lib/server/services/*"
  ```
- **Environment variables**: declared in `src/env.ts` and read from `$app/env/private` / `$app/env/public`.

---

# Architecture: strict layering

Code always flows: **Remote → Service → Query → DB**. Never skip a layer (e.g. a remote function must not call a Query directly).

- **Hooks**: `src/hooks.server.ts` only composes hooks with `sequence(...)`. Each hook is a named `Handle` export in its own file, `#lib/server/hooks/<name>.hook.ts` (`LoggingHook`, `ParaglideHook`, `AuthHook`, …). `LoggingHook` always runs first. `handleError` is `ErrorHook` from `#lib/server/hooks/error.hook.ts`. Put new request-level logic in a new hook file, not inline in `hooks.server.ts`.
- **Tables (when using Drizzle)**: one file per table in `#lib/server/db/schema/<name>.schema.ts`, all relations in `relations.schema.ts`, and every file re-exported from `schema/index.ts`. `drizzle.config.ts` sets `schema: './src/lib/server/db/schema'` so it reads the whole folder.
- **`better-auth` (when using auth)**:
  - `better-auth`'s tables (`UserTable`, `SessionTable`, `AccountTable`, `VerificationTable`, `TwoFactorTable`) are the project's own hand-written files, mapped in `#lib/server/auth.ts` (`drizzleAdapter(db, { schema: { user: UserTable, … } })`). Never run `auth generate` into them. When a `better-auth` plugin needs new columns or tables, add them by hand, using `npx auth generate --output tmp-auth.schema.ts` only as a reference, then delete that temporary file.
  - Sign-in flows run on the server only: route remotes (`src/routes/auth/login/login.remote.ts`, plus `register/` and `reset-password/` where the sign-in method has them) → `AuthService` (`#services/auth.service.ts`) → `auth.api.*`. `AuthService` maps `better-auth`'s error codes to the app's own. Components never call `better-auth` directly. Permission decisions load the user row through `AuthService.getCurrentUser` instead of trusting the session copy.
  - SMS (for phone auth flows) goes through `SmsService` (`#services/sms.service.ts`): `send` for free text, `sendPattern` for approved templates, `sendOtp` for verification codes (FarazSMS once `FARAZSMS_API_KEY` and `FARAZSMS_LINE_NUMBER` are set, otherwise logs to the server console in dev).
- **Shared helpers** (`#lib/server/logger.ts`, `#lib/server/pagination.ts` and `#lib/server/events.ts`), created when first needed:

### `#lib/server/logger.ts`

Requires `pino` and `rotating-file-stream` (`pino-pretty` as a dev dependency), `logs/` in `.gitignore`, and an optional `LOG_LEVEL` in `src/env.ts` (`trace` … `fatal`, or `silent`). Writes JSON lines to `logs/app.log` and `logs/error.log` (errors only), rotated daily (UTC) or past 20 MB, gzipped, 30 kept. Dev adds a colored `pino-pretty` console at `debug`; production writes the files only, at `info`; Vitest is silent.

```ts
import type { Level, Logger, LoggerOptions, StreamEntry } from 'pino';
import { AsyncLocalStorage } from 'node:async_hooks';
import { dev } from '$app/env';
import { LOG_LEVEL } from '$app/env/private';
import pino from 'pino';
import { createStream } from 'rotating-file-stream';

export type LogStore = { requestId: string; userId?: string };

/** Per-request log context: `LoggingHook` opens it, `AuthHook` adds `userId`. */
export const LogContext = new AsyncLocalStorage<LogStore>();

const REDACT_KEYS = [
	'password',
	'code',
	'otp',
	'token',
	'accessToken',
	'refreshToken',
	'secret',
	'apiKey',
	'authorization',
	'cookie',
	'["set-cookie"]'
];

const nested = (key: string) => (key.startsWith('[') ? `*${key}` : `*.${key}`);

export const logOptions: LoggerOptions = {
	base: null,
	timestamp: pino.stdTimeFunctions.isoTime,
	formatters: { level: (label) => ({ level: label }) },
	serializers: { err: pino.stdSerializers.err },
	redact: { paths: REDACT_KEYS.flatMap((key) => [key, nested(key)]), censor: '[REDACTED]' },
	mixin: () => LogContext.getStore() ?? {}
};

const fileStream = (name: string) =>
	createStream(
		(rotated) =>
			rotated
				? `${name}-${rotated.time.toISOString().slice(0, 10)}-${rotated.index}.log.gz`
				: `${name}.log`,
		{
			path: 'logs',
			interval: '1d',
			intervalBoundary: true,
			intervalUTC: true,
			size: '20M',
			compress: 'gzip',
			maxFiles: 30
		}
	);

const createRoot = async (): Promise<Logger> => {
	if (process.env.VITEST) return pino({ ...logOptions, level: 'silent' });

	const level = (LOG_LEVEL ?? (dev ? 'debug' : 'info')) as Level;
	const streams: StreamEntry[] = [
		{ level, stream: fileStream('app') },
		{ level: 'error', stream: fileStream('error') }
	];
	if (dev) {
		const { default: pretty } = await import('pino-pretty');
		streams.push({ level, stream: pretty({ colorize: true }) });
	}
	return pino({ ...logOptions, level }, pino.multistream(streams));
};

const root = await createRoot();
const loggers = new Map<string, Logger>();

export const createLogger = (name: string) => {
	let logger = loggers.get(name);
	if (!logger) {
		logger = root.child({ logger: name });
		loggers.set(name, logger);
	}
	return logger;
};
```

Call it the pino way, data first, then a constant message: `Log.info({ id, clinicId }, 'Room created')`, `Log.error({ err: error }, 'Error while finding post')`. Errors always go under `err`. Never interpolate values into the message, and put secrets under one of the redacted keys so they never reach the files. `requestId` and `userId` are stamped on every line by the context, so don't pass the caller's own id.

### `#lib/server/hooks/logging.hook.ts` and `error.hook.ts`

`LoggingHook` runs first in `sequence(...)`. `AuthHook` writes `userId` into `LogContext.getStore()` once the session is resolved. `hooks.server.ts` exports `handleError = ErrorHook`, and `App.Error` gains `requestId?: string` so the root `+error.svelte` can show a short reference.

```ts
// logging.hook.ts
export const LoggingHook: Handle = async ({ event, resolve }) => {
	const requestId = crypto.randomUUID();
	const response = await LogContext.run({ requestId }, () => resolve(event));
	response.headers.set('x-request-id', requestId);
	return response;
};

// error.hook.ts
const Log = createLogger('hook:error');

export const ErrorHook: HandleServerError = (caught) => {
	const route = caught.event.route.id;
	if (caught.kind === 'unknown') Log.error({ err: caught.error, route }, 'unexpected error');
	if (caught.kind === 'validation') {
		Log.warn({ issues: caught.issues, remote: caught.remote, route }, 'remote validation failed');
	}
	return { requestId: LogContext.getStore()?.requestId };
};
```

### `#lib/server/pagination.ts`

```ts
export type Pagination<T> = {
	data: T[];
	pagination: {
		total: number;
		limit: number;
		page: number;
		pages: number;
		remaining: number;
	};
};

export const paginate = <T>(items: T[], total: number, page = 1, limit = 10): Pagination<T> => {
	return {
		data: items,
		pagination: {
			total: total,
			limit: limit,
			page: page,
			pages: Math.ceil(total / limit),
			remaining: Math.max(0, total - page * limit)
		}
	};
};
```

### `#lib/server/events.ts`

The change-event bus behind `query.live`. Services call `Events.emit` after a successful write. Live queries call `Events.subscribe` and re-read through a Service. Add every topic to `AppEvents`, named `'<entity>.changed'`, with ids only in the payload.

With PostgreSQL, events go through `LISTEN`/`NOTIFY`, so every app instance sees them:

```ts
import { EventEmitter, on } from 'node:events';
import { db } from '#db';
import { createLogger } from '#lib/server/logger.ts';

export type AppEvents = {
	'post.changed': { id: string };
};

type Topic = keyof AppEvents;

const Log = createLogger('events');
const CHANNEL = 'app_events';

// One listener per open live query, so no listener cap.
const emitter = new EventEmitter().setMaxListeners(0);
let listening: Promise<unknown> | undefined;

export const Events = {
	// NOTIFY reaches every instance, this one included. Its payload limit is 8000 bytes.
	emit: <T extends Topic>(topic: T, payload: AppEvents[T]) => {
		db.$client
			.notify(CHANNEL, JSON.stringify({ topic, payload }))
			.catch((error) => Log.error({ topic, err: error }, 'Error while emitting event'));
	},
	// The listener is attached on this call, so subscribe before the first read.
	subscribe: <T extends Topic>(topic: T) => {
		listening ??= db.$client
			.listen(CHANNEL, (raw) => {
				const event = JSON.parse(raw) as { topic: Topic; payload: unknown };
				emitter.emit(event.topic, event.payload);
			})
			.catch((error) => {
				listening = undefined;
				Log.error({ err: error }, 'Error while listening for events');
			});
		return on(emitter, topic) as AsyncIterableIterator<[AppEvents[T]]>;
	}
};
```

With MySQL or SQLite, the bus is in-process only, so live updates reach a single app instance:

```ts
import { EventEmitter, on } from 'node:events';

export type AppEvents = {
	'post.changed': { id: string };
};

type Topic = keyof AppEvents;

// One listener per open live query, so no listener cap.
const emitter = new EventEmitter().setMaxListeners(0);

export const Events = {
	emit: <T extends Topic>(topic: T, payload: AppEvents[T]) => {
		emitter.emit(topic, payload);
	},
	// The listener is attached on this call, so subscribe before the first read.
	subscribe: <T extends Topic>(topic: T) => on(emitter, topic) as AsyncIterableIterator<[AppEvents[T]]>
};
```

## 1. Schema layer — `#lib/schema/*.schema.ts`

Shared types & Zod schemas. Usable on **both** client and server — no db imports, no server-only code.

- Constant tuples with `as const`, then a derived union type:
  ```ts
  export const POST_STATUSES = ['DRAFT', 'PUBLISHED'] as const;
  export type PostStatus = (typeof POST_STATUSES)[number];
  ```
- For polymorphic entities: a `XDataMap` keyed by discriminant, a `NarrowedX<T>` generic, and an `AnyX` union of all narrowed variants.
- "Filter" types are looser than DB filters — they can include virtual/UI-only values like `'ALL'` or `'MINE'` that the Service layer resolves before hitting the Query layer.
- Zod schemas for remote-function input go here too, named `XListSchema`, `XFindSchema`, etc., with `.default(...)` for optional fields. Export the inferred type: `export type XListParams = z.infer<typeof XListSchema>`.
  ```ts
  export const PostListSchema = z.object({
  	filter: z.enum(['ALL', 'MINE']).default('ALL'),
  	page: z.number().int().min(1).default(1),
  	limit: z.number().int().min(1).max(100).default(10)
  });
  export type PostListParams = z.infer<typeof PostListSchema>;
  ```
- Import DB row types with `import type { X } from '#db/schema/x.schema.ts'` — type-only, never a value import.

## 2. DB schema layer — `#lib/server/db/schema/*.schema.ts`

Drizzle table/enum definitions only.

- At the top of the file, before anything else: `export type X = typeof XTable.$inferSelect;` and `export type NewX = typeof XTable.$inferInsert;`
- snake_case column names (`'first_name'`), camelCase field names (`firstName`).
- Enums reuse schema-layer constants where one exists rather than re-declaring the list:
  - PostgreSQL: `pgEnum('post_status', POST_STATUSES)`
  - MySQL: `mysqlEnum('status', POST_STATUSES)`
  - SQLite: `text('status', { enum: POST_STATUSES })`
- Database-specific rules:
  - **PostgreSQL**: self-referencing FK uses `.references((): AnyPgColumn => XTable.id)`.
  - **MySQL**: has no `RETURNING` — generate ids in code (`$defaultFn(() => crypto.randomUUID())`) and read rows back after writes; use `varchar` with a length for keyed or unique text columns; self-referencing FK uses `.references((): AnyMySqlColumn => XTable.id)`.
  - **SQLite**: dates are `integer(..., { mode: 'timestamp_ms' })`, booleans `integer(..., { mode: 'boolean' })`, JSON `text(..., { mode: 'json' })`; driver cannot run async transactions; self-referencing FK uses `.references((): AnySQLiteColumn => XTable.id)`.
- Every table gets `createdAt` (`notNull().defaultNow()`) and `updatedAt` (`notNull().defaultNow().$onUpdate(() => new Date())`).

```ts
export type Post = typeof PostTable.$inferSelect;
export type NewPost = typeof PostTable.$inferInsert;

export const PostStatusEnum = pgEnum('post_status', POST_STATUSES);

export const PostTable = pgTable('post', {
	id: uuid('id').primaryKey().defaultRandom(),
	authorId: text('author_id')
		.notNull()
		.references(() => UserTable.id, { onDelete: 'cascade' }),
	title: text('title').notNull(),
	status: PostStatusEnum('status').notNull().default('DRAFT'),
	createdAt: timestamp('created_at').notNull().defaultNow(),
	updatedAt: timestamp('updated_at')
		.notNull()
		.defaultNow()
		.$onUpdate(() => new Date())
});
```

## 3. Query layer — `#lib/server/db/query/*.query.ts`

Pure data access. **No permission checks, no auth or ownership checks, no business rules.**

- Export a single object: `export const XQuery = { ... }`.
- Every method wraps its db call in try/catch and returns `ok(value)` or `err('DB_ERROR' as const)`.
- `const Log = createLogger('query:name');` — `Log.error(...)` on catch, `Log.warn(...)` on invalid input (e.g. bad page number).
- Multi-condition filters: build `const conditions: SQL[] = []`, push conditionally, then `and(...conditions)`.
- Paginated lists: validate `page`/`limit` first, run count + select together inside `db.transaction`, return through the shared `paginate()` helper.
- JSDoc block above every non-trivial method:
  ```ts
  /**
   * One-line description.
   *
   * Flow:
   * 1. ...
   * 2. ...
   *
   * Returns:
   * - Ok(...) ...
   * - Err(X_NOT_FOUND) if ...
   * - Err(DB_ERROR) if the query fails
   *
   * Notes:
   * - optional caveats
   */
  ```
- **This JSDoc block (Flow/Returns/Notes) is only used in the Query and Service layers.** Do not add it to Schema, DB schema, Remote, or Permissions files — those get normal one-line comments where needed, if any.

```ts
const Log = createLogger('query:post');

export const PostQuery = {
	/**
	 * Finds one post by id.
	 *
	 * Returns:
	 * - Ok(Post) when it exists
	 * - Err(POST_NOT_FOUND) if no post has that id
	 * - Err(DB_ERROR) if the query fails
	 */
	findById: async (id: string) => {
		try {
			const [post] = await db.select().from(PostTable).where(eq(PostTable.id, id)).limit(1);
			if (!post) return err('POST_NOT_FOUND' as const);
			return ok(post);
		} catch (error) {
			Log.error({ err: error }, 'Error while finding post');
			return err('DB_ERROR' as const);
		}
	}
};
```

## 4. Service layer — `#lib/server/services/*.service.ts`

Auth, permissions (or ownership checks when roles are not used), and cross-entity orchestration. Calls Query, never raw `db`.

- Export a single object: `export const XService = { ... }`.
- Methods that need auth take `event: RequestEvent` as the first argument.
- Standard method shape:
  1. With CASL permissions: `const { user, permissions } = event.locals;` (without roles: `const { user } = event.locals;`)
  2. General check:
     - With permissions: `if (!user || !permissions.can('action', 'subject')) return err('FORBIDDEN' as const);`
     - Without permissions: `if (!user) return err('FORBIDDEN' as const);`
  3. Fetch via `XQuery`, propagate errors: `if (result.isErr()) return err(result.error);`
  4. Instance-level check where relevant:
     - With permissions: `if (!permissions.can('update', subject('post', result.value))) return err('FORBIDDEN' as const);`
     - Without permissions: `if (result.value.authorId !== user.id) return err('FORBIDDEN' as const);`
  5. Perform the mutation via `XQuery`
  6. `Log.info({ id, ... }, 'X did thing')` on success
  7. `Events.emit('x.changed', { id })` after any write a live query may show
  8. `return ok(value)`
- Same JSDoc convention as the Query layer (see above).
- Rollback pattern for multi-step mutations: if a later step fails, undo the earlier one (e.g. call an `XService.revert` step from the remote) — this coordination lives in the layer calling the services (usually Remote), not inside a single service method, unless the whole operation belongs to one entity. The undo step must not itself be permission-checked, or a caller who is allowed to start the operation but not to undo it leaves the half-applied state behind.
- Multi-step mutations must establish permission **before** the first side effect, not between steps (e.g. an `XService.assertX(event, id)` helper that runs every check up front and returns the loaded row).
- `event.locals.user` is `undefined` on anonymous requests (and with roles enabled, `event.locals.permissions` holds the guest rules). Any method that reads `user` must check it first or compare with `user?.id`.
- `createLogger('service:name')`.

```ts
const Log = createLogger('service:post');

export const PostService = {
	/**
	 * Updates a post's title or status for its author (or an admin).
	 *
	 * Flow:
	 * 1. Pre-filters on the bare `post` subject type.
	 * 2. Loads the post.
	 * 3. Checks the loaded row, so CASL evaluates the ownership condition.
	 * 4. Writes the change.
	 * 5. Emits `post.changed` so live queries re-read it.
	 *
	 * Returns:
	 * - Ok(Post) with the updated row
	 * - Err(FORBIDDEN) if the caller may not update this post
	 * - Err(POST_NOT_FOUND) if no post has that id
	 * - Err(DB_ERROR) if a query fails
	 */
	update: async (event: RequestEvent, { id, ...changes }: PostUpdateParams) => {
		const { user, permissions } = event.locals;
		if (!user || !permissions.can('update', 'post')) return err('FORBIDDEN' as const);

		const post = await PostQuery.findById(id);
		if (post.isErr()) return err(post.error);
		if (!permissions.can('update', subject('post', post.value))) return err('FORBIDDEN' as const);

		const updated = await PostQuery.update(id, changes);
		if (updated.isErr()) return err(updated.error);

		Log.info({ id }, 'Post updated');
		Events.emit('post.changed', { id });
		return ok(updated.value);
	}
};
```

### Permission checks: never trust a bare subject type

`permissions.can('update', 'post')` passes a subject **type**, and CASL deliberately ignores conditions and field lists for those — it answers "could this role ever update some post?". It is a cheap pre-filter, never an authorization decision.

Every by-id or by-user operation needs a second check once the row is loaded:

```ts
// instance check — conditions are evaluated
if (!permissions.can('update', subject('post', post), 'status')) return err('FORBIDDEN' as const);

// or an explicit ownership comparison when the rule can't express it
if (userId !== user?.id && !permissions.can('access', 'admin')) return err('FORBIDDEN' as const);
```

The third argument is a **field name**, never an identity — `can('create', 'post', user.id)` does not scope anything to that user.

Methods that deliberately span every user (`listAll`, admin listings, anything returning hidden rows) are gated on `can('access', 'admin')`, because the per-entity `read` actions are granted to plain users for their own/visible rows.

## 5. Remote layer — `*.remote.ts`

SvelteKit remote functions (`query`, `command`, `form` from `$app/server`). This is the only layer allowed to call `error()` from `@sveltejs/kit`.

Before using a remote-function API these rules don't cover (`prerender`, `query.batch` details, `requested()`, `connected`, and so on), fetch and read [the remote functions docs](https://svelte.dev/docs/kit/remote-functions). Where the docs and this skill differ, this skill wins: Zod instead of Valibot, and every call goes through the Service layer.

Where each remote function lives:

- A remote used in one place (`form`, `query` or `command`) goes in that route's directory, named after the route: `src/routes/auth/login/login.remote.ts`.
- A remote used in more than one place (several routes, or a shared component) goes in `#lib/remotes/<entity>.remote.ts`. When a second place starts using a route's remote, move it there.

Which function to use:

- **Reads: `query(schema, handler)`**, awaited in components. Each piece of page data is its own query. Don't use `+page.server.ts` loads. A `+layout.server.ts` load is only for resolving the session or tenant and redirecting.
- **Forms: `form(schema, handler)`.** Every `<form>` element spreads a `form()` remote, with no exceptions. It uses `fields.*.as()`, `issues()`, `invalid()` for business-rule errors, client `preflight(schema)`, and `_`-prefixed names for sensitive fields (`_password`).
  - A search form that is submitted is a `form()` too: its handler validates the input and calls `redirect(303, ...)` to the page URL with the search params, so it works without JS. The page's query reads them from the URL as arguments.
  - Filters that apply as the user types are not a `<form>`. They bind their state straight to the query's arguments.
- **Other writes: `command(schema, handler)`**, only for actions with no form (a row toggle, a drag reorder, sign-out). Never `redirect()` in a command. Use `error(401)` or `error(403)`, or return a target for the client.
- **Live data: `query.live(schema, async function* (args) {...})`.** Every server-to-client push uses it. Writes from the client still go through `form()` or `command()` (a chat is `query.live` plus `form()`). No SSE or WebSocket `+server.ts` endpoints, no `EventSource`, and no polling with `setInterval` plus `.refresh()`.
  - It subscribes to [`#lib/server/events.ts`](#libservereventsts) before its first read, so no change slips in between.
  - On the first read and on every matching change event, it calls the same authorizing Service read and yields the full fresh value. A live stream keeps only the latest value, so never yield the event payload itself.
  - A `FORBIDDEN` result throws `error(403)`, which ends the stream, so revoked access stops updates.
  - It releases the subscription in `finally`, which runs when the last client disconnects.
- **Per-row lookups: `query.batch`**, whenever a list renders a per-row component that would call the same query n times.
- **No `prerender()`** for anything private, because prerendered results are public static files.

Refresh, optimistic updates and failures:

- After a successful write, the `form()` or `command()` handler calls `.refresh()` or `.set()` on exactly the plain queries it changed, so the new data rides back in the same response. Never use `invalidateAll()` or `invalidate()`, and don't rely on `form()`'s default invalidate-everything.
- Live queries need nothing from the handler: the Service's change event updates every open stream, the writer's included.
- Use `.updates(q.withOverride(...))` (optimistic UI) only for low-risk toggles and reorders. Never use it for money or for audited or frozen data.
- A query maps `FORBIDDEN` to `error(403)`. A `<svelte:boundary>` around each independent section renders the forbidden or empty state in its `failed` snippet. The app shell has one boundary for the page skeleton and generic failures.
- Schema-level validation failures (a stale client or tampering) go through the `handleError` hook (`ErrorHook`) with `kind: 'validation'`. It logs the issues at `warn` and returns the default safe message with the `requestId`. Field errors users should see come from `form()` issues and `invalid()`.
- Pass route params (ids, slugs, filters) as validated arguments. Queries can't read `event.params` or `event.url`. In `form()` and `command()` those describe the calling page, so never authorize with them.

Conventions:

- The first argument is a Zod schema (an inline `z.object({...})`, or a bare `z.uuid()` and the like). Schemas live in `#lib/schema`, because `.remote.ts` files can't export them.
- `const event = getRequestEvent();` as the first line of the handler.
- Call into the **Service** layer only.
- **Route guards do not protect remote functions.** Anything that keys off `event.route.id` is unreliable for a remote call, where the route is derived from a client-supplied header. Every remote function is a publicly reachable endpoint and must authorize itself through the Service layer — including the ones used only by admin pages.
- A remote that reads `event.locals.user` itself must gate on it first: `if (!user) error(401, 'Unauthorized');`
- Error mapping — exhaustively check known error codes, fall through to 500:
  ```ts
  if (result.isErr()) {
  	if (result.error === 'FORBIDDEN') error(403, 'Forbidden');
  	if (result.error === 'X_NOT_FOUND') error(404, 'X Not Found');
  	error(500, 'Internal Server Error');
  }
  ```
- No try/catch here — the `Result` type already carries failure.
- Side effects that shouldn't block the transactional outcome (notifications, emails, SMS, etc.) happen here, after a successful result — not inside the Service. The one exception is `Events.emit`, which the Service calls so that every write path updates live queries.

```ts
export const updatePost = command(PostUpdateSchema, async (payload) => {
	const event = getRequestEvent();
	const result = await PostService.update(event, payload);
	if (result.isErr()) {
		if (result.error === 'FORBIDDEN') error(403, 'Forbidden');
		if (result.error === 'POST_NOT_FOUND') error(404, 'Post Not Found');
		error(500, 'Internal Server Error');
	}

	return result.value;
});

export const createPost = form(PostCreateSchema, async (payload) => {
	const event = getRequestEvent();
	const result = await PostService.create(event, payload);
	if (result.isErr()) {
		if (result.error === 'FORBIDDEN') error(403, 'Forbidden');
		error(500, 'Internal Server Error');
	}

	void listPosts({ authorId: result.value.authorId }).refresh();
	return result.value;
});

// Submitted search form: validate, then put the search in the URL.
export const searchPosts = form(PostSearchSchema, async ({ q }) => {
	redirect(303, `/posts?${new URLSearchParams({ q })}`);
});

export const watchPost = query.live(z.uuid(), async function* (id) {
	const event = getRequestEvent();
	const read = async () => {
		const result = await PostService.findById(event, id);
		if (result.isErr()) {
			if (result.error === 'FORBIDDEN') error(403, 'Forbidden');
			if (result.error === 'POST_NOT_FOUND') error(404, 'Post Not Found');
			error(500, 'Internal Server Error');
		}

		return result.value;
	};

	const changes = Events.subscribe('post.changed');
	try {
		yield await read();
		for await (const [changed] of changes) {
			if (changed.id === id) yield await read();
		}
	} finally {
		await changes.return?.();
	}
});
```

## 6. Permissions layer — `#lib/permissions.ts` (when roles are used)

- One CASL `Permissions` type: a union of `[action, subject]` tuples, subjects being either a `Pick<Entity, 'fieldsUsedInConditions'>` or the bare string name.
- **Hard-coded roles**:
  - Roles are the `USER_ROLES` constant (`#lib/schema/user.schema.ts`), stored in the `user.role` enum column.
  - `definePermissionsFor(user)` builds rules per `user.role`, then applies cross-cutting restrictions after the role blocks (e.g. `if (user.banned) cannot('create', 'post');`).
  - `defineGuestPermissions()` returns the ability for anonymous requests, so `locals.permissions` is always set.
- **Database roles**:
  - Roles live in the `role` table (readable ids: `GUEST`, `USER`, `ADMIN`), and their CASL rules in `role_permission` (`action`, `subject`, `fields`, `conditions`, `inverted`). `user.role` references `role.id`.
  - `AuthHook` sets `locals.permissions` from `PermissionService.forUser(user)`. Anonymous requests use the `GUEST` role. Rules are cached for a minute; call `PermissionService.invalidate(roleId)` after changing them.
  - Conditions may use `${user.id}` / `${user.role}` placeholders, filled per request by `buildPermissions`.
  - `PermissionService.seedDefaults()` (run from `init` in `hooks.server.ts`) seeds the default roles into an empty database. Change roles in the database afterwards, not in the seed.
  - The `Permissions` type still lists every action and subject the code checks: when code checks a new action or subject, add it there too.
- Field-level restrictions: `can('update', 'post', ['title'], { authorId: user.id })`.

```ts
type PostSubject = Pick<Post, 'authorId' | 'status'>;

type Permissions = MongoAbility<
	| ['access', 'admin']
	| ['create' | 'read' | 'update' | 'delete', PostSubject | 'post']
>;
```

---

# General conventions

- Indentation: tabs. Quotes: single quotes.
- Imports: `type` imports in their own group, separated from value imports; alphabetized by path within each group; prefer subpath imports (`#lib/*`, `#db`, `#db/*`, `#services/*`) and `$app/env/private` over relative paths that cross layers.
- No classes, no default exports — every module exports one plain object of functions.
- Error handling: neverthrow (`ok`/`err`) everywhere except the Remote layer, where `Result` is converted to `error(status, message)`.
- Error codes are `'SCREAMING_SNAKE_CASE' as const` string literals, not custom Error subclasses.
- Logging: one `const Log = createLogger('layer:name');` per file, called pino-style: `Log.info({ fields }, 'Constant message')`, errors under `err`. `.fatal` for boot failures, `.error` for caught exceptions, `.warn` for invalid/rejected input, `.info` for successful mutations, `.debug` for expected/handled failures (e.g. signature validation failure). Log an error once, where it is caught, not again in each layer that passes it on. Phone numbers and names may be logged; secrets (`password`, `code`, `otp`, tokens, `secret`, `apiKey`, `authorization`, cookies) are redacted by key.
- IDs:
  - PostgreSQL: `better-auth` user IDs are `text`; other entities use `uuid` strings.
  - MySQL: `better-auth` user IDs are `varchar(36)`; other entities use `crypto.randomUUID()` strings in `varchar(36)`.
  - SQLite: `better-auth` user IDs are `text`; other entities use `crypto.randomUUID()` strings in `text`.
- The Flow/Returns/Notes JSDoc block is scoped to the Query and Service layers only — never add it to Remote, Schema, DB schema, or Permissions files.

# What NOT to do

- Don't put permission, auth, or ownership checks in the Query layer.
- Don't put Zod validation, db calls, or server-only imports in the Schema layer.
- Don't call the Query layer directly from the Remote layer — always go through a Service.
- Don't call `error()` from anywhere except the Remote layer.
- Don't put a remote in `#lib/remotes` while only one route uses it; keep it in that route's directory.
- Don't load page data in `+page.server.ts`, call `invalidateAll()` or `invalidate()`, or submit a writing form through `onsubmit` plus `command()`.
- Don't write a `<form>` element that doesn't spread a `form()` remote.
- Don't push data through SSE or WebSocket `+server.ts` endpoints, `EventSource`, or `setInterval` plus `.refresh()` polling. Use `query.live`.
- Don't call `Events.emit` outside the Service layer, and don't yield an event payload from a live query instead of re-reading through a Service.
- Don't swallow errors — always `return err(...)` and log via `Log`.
- Don't use classes or default exports.
