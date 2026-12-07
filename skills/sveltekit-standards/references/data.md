# Data: tables and queries

Queries answer "which rows match". Services decide whether the actor may ask.

## Connection

`src/lib/server/db/index.ts`

```ts
import { existsSync } from 'node:fs';

import { drizzle } from 'drizzle-orm/postgres-js';
import { z } from 'zod';

if (!process.env.DATABASE_URL && existsSync('.env')) process.loadEnvFile();

export const db = drizzle(z.url().parse(process.env.DATABASE_URL));
```

Vite doesn't copy `.env` values into `process.env`, so loading `.env` only when `DATABASE_URL` is unset keeps `npm run dev`, `test:db` (`e2e-env.ts`), and CI (no `.env` file) all working.

## Table

Use one file per table, with PascalCase exports, camelCase fields and snake_case columns.

`src/lib/server/db/tables/post.table.ts`

```ts
import { boolean, index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { UserTable } from './user.table.ts';

export type Post = typeof PostTable.$inferSelect;
export type NewPost = typeof PostTable.$inferInsert;

export const PostTable = pgTable(
	'post',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		authorId: text('author_id').notNull().references(() => UserTable.id),
		title: text('title').notNull(),
		body: text('body').notNull(),
		published: boolean('published').notNull().default(false),
		createdAt: timestamp('created_at').notNull().defaultNow(),
		updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date())
	},
	(table) => [index('post_author_id_idx').on(table.authorId)]
);
```

Default to the private state. Decide what deleting a parent does for each relationship: here, a user who has posts can't be deleted. Enforce uniqueness with a constraint, because a check in code loses to a concurrent request.

`drizzle.config.ts`

```ts
import { existsSync } from 'node:fs';

import { defineConfig } from 'drizzle-kit';

if (!process.env.DATABASE_URL && existsSync('.env')) process.loadEnvFile();

export default defineConfig({
	dialect: 'postgresql',
	schema: './src/lib/server/db/tables',
	dbCredentials: { url: process.env.DATABASE_URL! }
});
```

## Query

`src/lib/server/queries/post.query.ts`

```ts
import { and, eq } from 'drizzle-orm';

import { db } from '#lib/server/db/index.ts';
import { PostTable } from '#lib/server/db/tables/post.table.ts';

export const PostQuery = {
	async findById(id: string) {
		const rows = await db.select().from(PostTable).where(eq(PostTable.id, id));
		return rows.at(0);
	},

	async publishDraft(id: string, authorId: string, executor: Pick<typeof db, 'update'> = db) {
		const rows = await executor
			.update(PostTable)
			.set({ published: true })
			.where(and(
				eq(PostTable.id, id),
				eq(PostTable.authorId, authorId),
				eq(PostTable.published, false)
			))
			.returning({ id: PostTable.id });
		return rows.at(0);
	}
};
```

`publishDraft` is a **guarded write**: it repeats the facts the policy relied on in its `WHERE` clause. If ownership or state changed after the check, no row matches and the service reports a conflict. Two simultaneous requests can't both succeed.

These conditions are race protection and belong in the query. The permission decision still belongs to the service, so a guarded write never replaces the policy check, and the policy check never makes the guard redundant.

## List scope

A list needs the same visibility rule as a single read, expressed in SQL:

```ts
export function visiblePosts(viewerId?: string) {
	const isPublished = eq(PostTable.published, true);
	return viewerId ? or(isPublished, eq(PostTable.authorId, viewerId)) : isPublished;
}
```

Pass the verified user ID. Apply the scope to both the page and the count, before pagination. In a multi-tenant app, wrap it: `and(eq(table.tenantId, tenantId), scope)`. Sort by a unique tie-breaker so pages don't overlap. Test that the list returns exactly the rows `PostPolicy.view` allows, for each kind of viewer.

## Migrations

Read the generated SQL before applying it, because a rename can come out as a drop plus an add. To require a new column on existing data, add it as nullable, backfill it, then enforce the constraint. Run each migration against an empty database and against a copy of the previous schema with representative rows.
