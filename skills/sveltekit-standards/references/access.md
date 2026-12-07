# Access: identity, permissions and logging

Better Auth says who is calling. CASL rules say what that person may do. The service enforces the answer.

## Better Auth

`src/lib/server/auth.ts`

```ts
import { getRequestEvent } from '$app/server';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { betterAuth } from 'better-auth';
import { sveltekitCookies } from 'better-auth/svelte-kit';

import { db } from '#lib/server/db/index.ts';
import { AccountTable } from '#lib/server/db/tables/account.table.ts';
import { SessionTable } from '#lib/server/db/tables/session.table.ts';
import { UserTable } from '#lib/server/db/tables/user.table.ts';
import { VerificationTable } from '#lib/server/db/tables/verification.table.ts';

export const auth = betterAuth({
	database: drizzleAdapter(db, {
		provider: 'pg',
		schema: {
			user: UserTable,
			account: AccountTable,
			session: SessionTable,
			verification: VerificationTable
		}
	}),
	emailAndPassword: { enabled: true },
	// Closes the public routes. Server calls through `auth.api` still work.
	disabledPaths: ['/sign-in/email', '/sign-up/email'],
	// Must stay last: it copies Better Auth's cookies onto the SvelteKit response.
	plugins: [sveltekitCookies(getRequestEvent)]
});

export type AuthUser = typeof auth.$Infer.Session.user;
export type AuthSession = typeof auth.$Infer.Session.session;
```

These four tables are your own hand-written files, one per table. Never run `auth generate` into them. When an option or plugin needs new columns, run `npx auth generate --output tmp-auth.schema.ts`, copy over what is missing by hand, and delete the temporary file.

### Sign-in

Sign-in, sign-up and password flows run only on the server: form → remote → `AuthService` → `auth.api`. Components never use the Better Auth client.

`src/lib/server/services/auth.service.ts`

```ts
import { APIError } from 'better-auth/api';

import { auth } from '#lib/server/auth.ts';
import { consume, SignInLimits } from '#lib/server/rate-limit.ts';

export const AuthService = {
	async signIn(input: { email: string; password: string }, client: { ip: string; headers: Headers }) {
		const account = `${input.email.toLowerCase()}|${client.ip}`;
		if (!(await consume(SignInLimits.ip, client.ip))) return 'rate-limited';
		if (!(await consume(SignInLimits.account, account))) return 'rate-limited';

		try {
			await auth.api.signInEmail({ body: input, headers: client.headers });
			// Only failed attempts should count.
			await SignInLimits.account.delete(account);
			await SignInLimits.ip.reward(client.ip);
			return 'signed-in';
		} catch (cause) {
			if (cause instanceof APIError && cause.body?.code === 'INVALID_EMAIL_OR_PASSWORD') {
				return 'invalid-credentials';
			}
			throw cause;
		}
	}
};
```

`src/lib/remotes/auth.remote.ts`

```ts
import { form, getRequestEvent } from '$app/server';
import { invalid, redirect } from '@sveltejs/kit';

import { SignInSchema } from '#lib/schema/auth.schema.ts';
import { AuthService } from '#lib/server/services/auth.service.ts';

export const signIn = form(SignInSchema, async ({ email, _password }) => {
	const { getClientAddress, request } = getRequestEvent();
	const outcome = await AuthService.signIn(
		{ email, password: _password },
		{ ip: getClientAddress(), headers: request.headers }
	);
	switch (outcome) {
		case 'rate-limited': invalid('Too many attempts. Try again later.');
		case 'invalid-credentials': invalid('Wrong email or password');
		case 'signed-in': redirect(303, '/');
		default: outcome satisfies never;
	}
});
```

`src/lib/schema/auth.schema.ts`

```ts
import { z } from 'zod';

export const SignInSchema = z.object({ email: z.email(), _password: z.string().min(1) });
```

- Add every other public route that a remote replaces to `disabledPaths`. Leave OAuth callbacks and email verification links open.
- Map the error codes you expect to outcomes, and rethrow the rest. Give a wrong email and a wrong password the same message.

### Rate limits

Better Auth's own limiter covers only its public routes, so calls through `auth.api` need one in the service. Use `rate-limiter-flexible`. During planning, ask the user where to keep the counters:

| Store | Choose when | Limits |
| --- | --- | --- |
| **Database** | The app already uses PostgreSQL. Recommend this by default. | Shared by all app instances. Adds a few small writes per attempt. |
| **Redis** | Redis already runs in production, or limited actions are very frequent | Shared by all app instances. One more service to run. |
| **Memory** | One long-running app process | Each process counts alone, and a restart resets the counters. Unsuitable for serverless. |

This is the database version:

`src/lib/server/rate-limit.ts`

```ts
import type { RateLimiterAbstract } from 'rate-limiter-flexible';

import { RateLimiterDrizzle, RateLimiterRes } from 'rate-limiter-flexible';

import { db } from '#lib/server/db/index.ts';
import { RateLimitTable } from '#lib/server/db/tables/rate-limit.table.ts';

const createLimiter = (keyPrefix: string, points: number, duration: number) =>
	new RateLimiterDrizzle({ storeClient: db, schema: RateLimitTable, keyPrefix, points, duration });

export const SignInLimits = {
	/** 50 failures per IP per hour. */
	ip: createLimiter('sign-in-ip', 50, 60 * 60),
	/** 5 failures per email and IP in 15 minutes. */
	account: createLimiter('sign-in-account', 5, 15 * 60)
};

/** False when the limit is reached. A store failure throws, so sign-in stops instead of running unlimited. */
export async function consume(limiter: RateLimiterAbstract, key: string) {
	try {
		await limiter.consume(key);
		return true;
	} catch (cause) {
		if (cause instanceof RateLimiterRes) return false;
		throw cause;
	}
}
```

`src/lib/server/db/tables/rate-limit.table.ts`

```ts
import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

// Column names are fixed by rate-limiter-flexible.
export const RateLimitTable = pgTable('rate_limit', {
	key: text('key').primaryKey(),
	points: integer('points').notNull(),
	expire: timestamp('expire')
});
```

For Redis, run `npm i ioredis`, drop the table, and replace `createLimiter`:

```ts
const redis = new Redis(process.env.REDIS_URL!);
const createLimiter = (keyPrefix: string, points: number, duration: number) =>
	new RateLimiterRedis({ storeClient: redis, keyPrefix, points, duration });
```

For memory, drop the table too:

```ts
const createLimiter = (keyPrefix: string, points: number, duration: number) =>
	new RateLimiterMemory({ keyPrefix, points, duration });
```

- Count the attempt before checking the password. Counting afterwards lets simultaneous guesses through.
- The strict limit combines email and IP, so a stranger can't lock a user out from another address. Guessing one account from many IPs needs a second defense, such as two-factor sign-in.
- Give sign-up, password reset and one-time codes their own limits. For a code, also limit by account alone, because codes are short.
- Behind a proxy, set `ADDRESS_HEADER` (and `XFF_DEPTH` for `X-Forwarded-For`) for `adapter-node`. Otherwise every visitor shares the proxy's IP, and one attacker blocks them all.

## Hooks

Each hook is a named export in its own file, `#lib/server/hooks/<name>.hook.ts`. `hooks.server.ts` only composes them. `LoggingHook` runs first, so every later log line has the request ID.

`src/app.d.ts`

```ts
import type { AuthSession, AuthUser } from '#lib/server/auth.ts';

declare global {
	namespace App {
		interface Error {
			requestId?: string;
		}
		interface Locals {
			requestId?: string;
			user?: AuthUser;
			session?: AuthSession;
		}
	}
}
```

`src/hooks.server.ts`

```ts
import { sequence } from '@sveltejs/kit/hooks';

import { AuthHook } from '#lib/server/hooks/auth.hook.ts';
import { ErrorHook } from '#lib/server/hooks/error.hook.ts';
import { LoggingHook } from '#lib/server/hooks/logging.hook.ts';

export const handle = sequence(LoggingHook, AuthHook);
export const handleError = ErrorHook;
```

`src/lib/server/hooks/logging.hook.ts`

```ts
import type { Handle } from '@sveltejs/kit';

import { LogContext } from '#lib/server/logger.ts';

export const LoggingHook: Handle = ({ event, resolve }) => {
	const requestId = crypto.randomUUID();
	event.locals.requestId = requestId;
	return LogContext.run({ requestId }, () => resolve(event));
};
```

`src/lib/server/hooks/auth.hook.ts`

```ts
import type { Handle } from '@sveltejs/kit';

import { building } from '$app/env';
import { svelteKitHandler } from 'better-auth/svelte-kit';

import { auth } from '#lib/server/auth.ts';
import { LogContext } from '#lib/server/logger.ts';

export const AuthHook: Handle = async ({ event, resolve }) => {
	const session = await auth.api.getSession({ headers: event.request.headers });
	event.locals.user = session?.user;
	event.locals.session = session?.session;

	const context = LogContext.getStore();
	if (context) context.userId = session?.user.id;

	return svelteKitHandler({ event, resolve, auth, building });
};
```

`src/lib/server/hooks/error.hook.ts`

```ts
import type { HandleServerError } from '@sveltejs/kit';

import { logger } from '#lib/server/logger.ts';

export const ErrorHook: HandleServerError = ({ kind, event, error }) => {
	// Errors thrown by a hook arrive outside the log context, so pass the ID explicitly.
	const { requestId } = event.locals;
	if (kind === 'unknown') {
		const type = error instanceof Error ? error.name : 'Unknown';
		logger.error({ requestId, route: event.route.id, type }, 'Request failed');
	}
	return { requestId };
};
```

SvelteKit 3 also passes expected errors, such as `error(404, ...)`, to `handleError`. Returning only `requestId` keeps their message, and gives unknown errors a safe generic one. Show the ID on the error page, so a user's report leads to the log line:

`src/routes/+error.svelte`

```svelte
<script lang="ts">
	import { page } from '$app/state';
</script>

<h1>{page.status}</h1>
<p>{page.error?.message}</p>
{#if page.error?.requestId}<p>Reference: <code>{page.error.requestId}</code></p>{/if}
```

`user` and `session` are `undefined` for a guest. Their types are inferred from the `auth` config, so plugin fields appear on their own. `locals.session` holds the session token, so keep it out of responses and logs.

When a decision depends on a role, membership or tenant, load it fresh from the database by user ID, because the session copy can be stale. A tenant ID sent by the client is a request to verify.

## Rules

`src/lib/permissions.ts`

```ts
import type { MongoAbility } from '@casl/ability';
import type { Post } from '#lib/server/db/tables/post.table.ts';
import type { User } from '#lib/server/db/tables/user.table.ts';

import { AbilityBuilder, createMongoAbility } from '@casl/ability';

export type Viewer = Pick<User, 'id'> | undefined;
export type PostSubject = Pick<Post, 'authorId' | 'published'>;
export type Permissions = MongoAbility<['view' | 'publish', PostSubject | 'post']>;

export const permissionsFor = (user: Viewer): Permissions => {
	const { can, build } = new AbilityBuilder<Permissions>(createMongoAbility);

	// Everyone, guests included.
	can('view', 'post', { published: true });

	if (user) {
		can('view', 'post', { authorId: user.id });
		can('publish', 'post', { authorId: user.id, published: false });
	}

	return build();
};
```

CASL denies whatever no rule allows. Add a resource by extending the union with another `[actions, Subject | 'name']` tuple. Build the ability per viewer and per request. Keep `#lib/server/*` imports here `import type` only, and guard non-server files against value imports from `#lib/server/*` in `eslint.config.js`.

### Roles

As the app grows, keep one factory and order it from general to specific: own rows, then unrestricted users, then roles, then prohibitions. In this example every caller is signed in:

```ts
export const permissionsFor = (user: User): Permissions => {
	const { can, cannot, build } = new AbilityBuilder<Permissions>(createMongoAbility);

	// Every signed-in user: their own row, sessions, notifications and support requests.
	can('read', 'user', { id: user.id });
	can('update', 'user', OWN_PROFILE_FIELDS, { id: user.id });
	can('manage', 'session', { userId: user.id });
	can('manage', 'notification', { userId: user.id });
	can('manage', 'supportRequest', { userId: user.id });

	if (!user.restricted) {
		can('create', 'organization');
		can(['read', 'update', 'delete'], 'organization', { adminUserId: user.id });
		can('manage', 'member', { organizationAdminUserId: user.id });

		if (user.platformRole === 'OPERATOR') {
			can('access', 'platform');
			can('read', ['user', 'organization', 'member', 'auditEvent']);
			can('approve', 'organization');
			can('manage', 'supportRequest');
		}

		if (user.platformRole === 'OWNER') can('manage', 'all');
	}

	// Nobody changes the OWNER's role, the OWNER included.
	cannot('update', 'user', ['platformRole'], { platformRole: 'OWNER' });

	return build();
};
```

- Later rules override earlier ones, so a `cannot` that must always hold goes last. Placed earlier, `can('manage', 'all')` would undo it.
- `OWN_PROFILE_FIELDS` lists the fields users may change on themselves, such as `['name', 'image']`. Leave role and restriction fields out.
- Add `'manage'` and `'all'` to the `Permissions` type when rules use them.
- Pass a freshly loaded user row, so a new restriction or role change applies at once.

## Policy

`src/lib/server/policies/post.policy.ts`

```ts
import type { PostSubject, Viewer } from '#lib/permissions.ts';

import { subject } from '@casl/ability';

import { permissionsFor } from '#lib/permissions.ts';

export const PostPolicy = {
	view(user: Viewer, post: PostSubject) {
		const permissions = permissionsFor(user);
		return permissions.can('view', subject('post', { ...post }));
	},

	publish(user: Viewer, post: PostSubject) {
		const permissions = permissionsFor(user);
		return permissions.can('publish', subject('post', { ...post }));
	}
};
```

Always check a loaded row. `can('publish', 'post')` ignores conditions and only answers "could this user ever publish some post?". The spread keeps CASL's type tag off the original row. Call `can` on the ability itself: `const { can } = permissionsFor(user)` loses `this` and throws. Only `AbilityBuilder` methods can be destructured.

For field-level rules, pass the field name as the third argument and check every submitted field. Without a field, `can('update', row)` is true as soon as any one field is allowed. When a write moves a resource, check access to the destination too.

## Logging

`src/lib/server/logger.ts`

```ts
import { AsyncLocalStorage } from 'node:async_hooks';

import pino from 'pino';

/** Opened by `LoggingHook`. `AuthHook` adds the user ID. */
export const LogContext = new AsyncLocalStorage<{ requestId: string; userId?: string }>();

export const logger = pino({
	// Adds requestId and userId to every line.
	mixin: () => ({ ...LogContext.getStore() }),
	redact: {
		paths: ['password', 'token', 'headers.cookie', 'headers.authorization'],
		remove: true
	}
});
```

Import `logger` anywhere on the server. The caller's IDs are added for you, so log only what the line is about.

`query.live` is the exception: after its first `yield`, it runs outside the request's log context. Read `const { requestId, user } = getRequestEvent().locals` at the top of the generator, and pass `requestId` and `userId: user?.id` in each log call.

Redaction matches only these exact paths, so log chosen IDs and leave out whole sessions, headers, bodies and provider responses. `ErrorHook` logs the error's type because a database error can carry query parameters. Log the message and stack too once you have checked what your driver puts in them.

Log a success after the write commits, and log an unexpected error only in `ErrorHook`. During server rendering SvelteKit can report one failed query twice, and both lines share a request ID.
