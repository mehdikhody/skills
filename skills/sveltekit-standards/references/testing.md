# Testing

Test each behavior at the lowest layer that really decides it, then cover the wiring with a few journeys. Start a bug fix with a failing test at that layer.

| Behavior | Test with |
| --- | --- |
| Accepted input, exact output fields | Vitest on the schema |
| Who may do what | Vitest table on the policy |
| Outcomes, concealment, no write on denial | Vitest on the service, with fake queries |
| SQL filters, constraints, races, rollback | Vitest against the production database engine |
| Reactive logic and stateful views | [Svelte tests](../../svelte-standards/references/testing.md) in Vitest (extract logic first; [UI](ui.md) example) |
| Session, remote, refresh and persistence together | Playwright against the real app |
| Visual and interaction quality | [UI review](../../svelte-standards/references/ui-review.md) |

## Policy

`test/post.policy.test.ts`

```ts
import { expect, it } from 'vitest';

import { PostPolicy } from '#lib/server/policies/post.policy.ts';

const author = { id: 'a' };
const reader = { id: 'b' };

it.each([
	{ who: 'guest', user: undefined, published: false, view: false, publish: false },
	{ who: 'reader', user: reader, published: false, view: false, publish: false },
	{ who: 'author', user: author, published: false, view: true, publish: true },
	{ who: 'guest', user: undefined, published: true, view: true, publish: false },
	{ who: 'reader', user: reader, published: true, view: true, publish: false },
	{ who: 'author', user: author, published: true, view: true, publish: false }
])('$who, published: $published', ({ user, published, view, publish }) => {
	const post = { authorId: author.id, published };
	expect(PostPolicy.view(user, post)).toBe(view);
	expect(PostPolicy.publish(user, post)).toBe(publish);
});
```

## Service

Fake the queries. Keep the policy and schema real, because they are part of the behavior.

`test/post.service.test.ts`

```ts
import type { PostView } from '#lib/schema/post.schema.ts';

import { beforeEach, expect, it, vi } from 'vitest';

import { PostQuery } from '#lib/server/queries/post.query.ts';
import { PostService } from '#lib/server/services/post.service.ts';

vi.mock('#lib/server/queries/post.query.ts', () => ({
	PostQuery: { findById: vi.fn(), publishDraft: vi.fn() }
}));

const draft = {
	id: 'f197e9f4-65a2-4e65-aac6-1924177c73e9',
	title: 'Field notes',
	body: 'The first rain arrived before sunrise.',
	published: false,
	canPublish: true
} satisfies PostView;

const author = { id: 'a' };
const reader = { id: 'b' };

beforeEach(() => {
	vi.resetAllMocks();
	vi.mocked(PostQuery.findById).mockResolvedValue({
		id: draft.id,
		title: draft.title,
		body: draft.body,
		published: false,
		authorId: author.id,
		createdAt: new Date(0),
		updatedAt: new Date(0)
	});
});

it('returns exactly the client view', async () => {
	expect(await PostService.view(author, draft.id)).toEqual(draft);
});

it('hides a private draft and writes nothing', async () => {
	expect(await PostService.view(reader, draft.id)).toBeNull();
	expect(await PostService.publish(reader, draft.id)).toBe('missing');
	expect(PostQuery.publishDraft).not.toHaveBeenCalled();
});

it('requires a session', async () => {
	expect(await PostService.publish(undefined, draft.id)).toBe('unauthenticated');
});

it('reports a lost race', async () => {
	vi.mocked(PostQuery.publishDraft).mockResolvedValue(undefined);
	expect(await PostService.publish(author, draft.id)).toBe('conflict');
});
```

## E2E database

Database and browser tests run against real PostgreSQL in Docker Desktop, in a separate database whose name ends in `_e2e`. Reuse the PostgreSQL container that the project's `DATABASE_URL` already points to. If nothing is listening there, ask the user to start Docker Desktop or the container.

This script adds `E2E_DATABASE_URL` to `.env` if it is missing, creates the database if it doesn't exist, and pushes the current tables. It needs Node 22.18 or later.

`scripts/e2e-db.ts`

```ts
import { execSync } from 'node:child_process';
import { appendFileSync, existsSync } from 'node:fs';

import postgres from 'postgres';

if (existsSync('.env')) process.loadEnvFile();

if (!process.env.E2E_DATABASE_URL) {
	const url = new URL(process.env.DATABASE_URL!);
	url.pathname += '_e2e';
	process.env.E2E_DATABASE_URL = url.href;
	appendFileSync('.env', `\nE2E_DATABASE_URL="${url.href}"\n`);
}

// Checks that the URL is a local *_e2e database, then makes it DATABASE_URL.
await import('../test/e2e-env.ts');

const server = new URL(process.env.DATABASE_URL!);
const name = decodeURIComponent(server.pathname.slice(1));
server.pathname = '/postgres';

const sql = postgres(server.href);
const [existing] = await sql`select 1 from pg_database where datname = ${name}`;
if (!existing) await sql`create database ${sql(name)}`;
await sql.end();

execSync('npx drizzle-kit push --force', { stdio: 'inherit' });
```

`test/e2e-env.ts`

```ts
import { existsSync } from 'node:fs';

if (existsSync('.env')) process.loadEnvFile();

const url = new URL(process.env.E2E_DATABASE_URL!);
const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
if (!local || !url.pathname.endsWith('_e2e')) {
	throw new Error('E2E_DATABASE_URL must be a local database whose name ends in _e2e');
}

process.env.DATABASE_URL = url.href;
```

`playwright.config.ts`

```ts
import './test/e2e-env.ts';

import { defineConfig } from '@playwright/test';

export default defineConfig({
	testDir: 'test',
	testMatch: '**/*.e2e.ts',
	use: { baseURL: 'http://localhost:4173' },
	webServer: {
		command: 'npm run build && npm run preview -- --port 4173 --strictPort',
		port: 4173,
		// A running server could be using the development database.
		reuseExistingServer: false
	}
});
```

`vitest.db.config.ts`

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
	test: { include: ['test/**/*.db.ts'], setupFiles: ['./test/e2e-env.ts'] }
});
```

```json
"test:db": "node scripts/e2e-db.ts && vitest run --config vitest.db.config.ts",
"test:e2e": "node scripts/e2e-db.ts && playwright test"
```

`push --force` can drop columns, which is why both files refuse any other database. Keep `.env` out of git. If the app needs an origin, such as Better Auth's base URL, set it to the Playwright `baseURL` for these runs.

## Database

Use unique rows per test, and close the pool in `afterAll(() => db.$client.end())` so Vitest exits cleanly. Run competing writes for real, in a `test/*.db.ts` file:

```ts
const results = await Promise.all([
	PostQuery.publishDraft(id, authorId),
	PostQuery.publishDraft(id, authorId)
]);
expect(results.filter(Boolean)).toEqual([{ id }]);
```

## Journey

Use two browser contexts, so the author's session can't leak into the guest's. Two project helpers are assumed: `signUp` registers a unique user through the app's own sign-up page and returns the user's ID, and `createDraft` inserts a draft with unique text.

```ts
test('a private draft becomes public after its author publishes', async ({ page, browser, baseURL }) => {
	const post = await createDraft(await signUp(page));
	const guest = await browser.newPage({ baseURL });

	const hidden = await guest.goto(`/posts/${post.id}`);
	expect(hidden?.status()).toBe(404);
	expect(await hidden!.text()).not.toContain(post.body);

	await page.goto(`/posts/${post.id}`);
	await page.getByRole('button', { name: 'Publish' }).click();
	await expect(page.getByText('Published', { exact: true })).toBeVisible();

	await guest.goto(`/posts/${post.id}`);
	await expect(guest.getByText(post.body)).toBeVisible();
	await guest.close();
});
```

The guest check reads the response body, because a 404 page can still leak data. Delete the created rows in a test teardown, children first, so they go even when the test fails.

Also call a remote directly without a session, and confirm the status and that nothing was written. If a component test passes but the journey fails, check the session, then the remote response, then the stored row.
