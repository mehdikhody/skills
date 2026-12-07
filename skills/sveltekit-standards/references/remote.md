# Remote: contracts, entry points and errors

A remote function is a public endpoint. It parses input, reads the actor from the request, calls one service operation and translates the outcome. Page guards and hidden buttons don't protect it.

## Contract

`src/lib/schema/post.schema.ts`

```ts
import { z } from 'zod';

export const PostIdSchema = z.uuid();

export const PostViewSchema = z.strictObject({
	id: PostIdSchema,
	title: z.string(),
	body: z.string(),
	published: z.boolean(),
	canPublish: z.boolean()
});

export type PostView = z.infer<typeof PostViewSchema>;
```

Input schemas list only what the caller may choose. The actor comes from the session. The strict output schema rejects any extra field, so a raw row fails in the service instead of reaching the client.

## Pick the primitive

| Primitive | For |
| --- | --- |
| `query` | Reads |
| `form` | Every `<form>` in the app |
| `command` | Actions without a form, such as a toggle or Publish |
| `query.live` | Reads that follow server changes |

## Read and write

`src/lib/remotes/post.remote.ts`

```ts
import { command, getRequestEvent, query } from '$app/server';
import { error } from '@sveltejs/kit';

import { PostIdSchema } from '#lib/schema/post.schema.ts';
import { logger } from '#lib/server/logger.ts';
import { PostService } from '#lib/server/services/post.service.ts';

export const getPost = query(PostIdSchema, async (id) => {
	const { user } = getRequestEvent().locals;
	const post = await PostService.view(user, id);
	if (!post) error(404, 'Post not found');
	return post;
});

export const publishPost = command(PostIdSchema, async (id) => {
	const { user } = getRequestEvent().locals;
	const outcome = await PostService.publish(user, id);
	switch (outcome) {
		case 'unauthenticated': error(401, 'Sign in required');
		case 'missing': error(404, 'Post not found');
		case 'forbidden': error(403, 'Publishing denied');
		case 'conflict': error(409, 'Post changed. Reload and try again.');
		case 'published':
			logger.info({ postId: id }, 'Post published');
			await getPost(id).refresh();
			break;
		default:
			outcome satisfies never;
	}
});
```

After a write, refresh every read it changed, including lists and counts. The refreshed data returns in the same response.

End each `switch` with `satisfies never`. A new service outcome then fails the type check until the remote handles it.

## Rules

- **Location:** every remote function lives in `#lib/remotes/<entity>.remote.ts`, including one that a single route uses.
- **Page data:** read it with `query`. Keep `+page.server.ts` free of page data, and use a `+layout.server.ts` load only to resolve the session or tenant and redirect.
- **Refresh:** call `.refresh()` or `.set()` on the exact queries a write changed. Never call `invalidateAll()` or `invalidate()`.
- **Redirects:** `redirect()` works in `query` and `form`. A `command` returns the target, and the client calls `goto`.
- **Per-row reads:** when each row of a list calls the same query, use `query.batch` so the calls become one request and one SQL query.
- **`prerender`:** only for public data, because its results become public static files.
- **Server push:** use `query.live` over HTTP/2 ([live.md](live.md)). It replaces SSE and WebSocket `+server.ts` endpoints, `EventSource`, and polling with `setInterval`. Keep `+server.ts` only for external webhooks or binary/file downloads, delegating to a Service.
- **Authorization:** decide from `locals` and validated arguments. In a remote call, `event.route`, `event.params` and `event.url` describe the calling page and come from the client, so they prove nothing.

## Forms

Every `<form>` in the app spreads a remote `form`. That includes sign-in, search and one-field forms. It replaces form actions, `onsubmit` handlers that call a `command`, and manual `fetch` calls. In the app, swap the plain elements below for `shadcn-svelte` components per `svelte-standards`.

`PostCreateSchema` is `z.object({ title: z.string().trim().min(1).max(120), body: z.string().min(1) })` in the post schema file. `PostService.create` returns a named outcome like `publish` does.

```ts
export const createPost = form(PostCreateSchema, async (input, issue) => {
	const { user } = getRequestEvent().locals;
	const result = await PostService.create(user, input);
	switch (result.outcome) {
		case 'unauthenticated': error(401, 'Sign in required');
		case 'title-taken': invalid(issue.title('You already have a post with this title'));
		case 'created': redirect(303, `/posts/${result.id}`);
		default: result satisfies never;
	}
});
```

```svelte
<form {...createPost.preflight(PostCreateSchema)}>
	<label>
		Title
		<input {...createPost.fields.title.as('text')} />
	</label>
	{#each createPost.fields.title.issues() ?? [] as issue}<p role="alert">{issue.message}</p>{/each}

	<label>
		Body
		<textarea {...createPost.fields.body.as('text')}></textarea>
	</label>
	{#each createPost.fields.body.issues() ?? [] as issue}<p role="alert">{issue.message}</p>{/each}

	<button disabled={createPost.pending > 0}>Create</button>
</form>
```

- `preflight` gives instant feedback in the browser. The server still parses every submission.
- Use `invalid(...)` for a problem the user can correct, so their input stays on screen. Use `error(...)` for the rest.
- Start the name of a sensitive field with an underscore, such as `_password`, so its value is never sent back to the page.
- When one form repeats in a list, give each row its own instance with `updatePost.for(post.id)`.
- The route owns the `<form>`. To test its fields in isolation, move them into a view that takes the field attributes and issues as props.

## Outcomes

| Situation | Client sees |
| --- | --- |
| Field the user can correct | Form issue |
| No session | 401 |
| Visible resource, action denied | 403 |
| Absent, or hidden from this actor | 404, identical for both |
| State changed since it was read | 409 |
| Anything unexpected | Generic 500, logged by `ErrorHook` |

Let unexpected exceptions propagate. Turning one into a 404 hides an outage.

## Live reads

See [Live reads](live.md) for HTTP/2 setup, the PostgreSQL `LISTEN`/`NOTIFY` event bus, and `query.live`.
