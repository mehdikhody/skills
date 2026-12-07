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
- **Server push:** use `query.live`. It replaces SSE and WebSocket `+server.ts` endpoints, `EventSource`, and polling with `setInterval`.
- **Authorization:** decide from `locals` and validated arguments. In a remote call, `event.route`, `event.params` and `event.url` describe the calling page and come from the client, so they prove nothing.

## Forms

Every `<form>` in the app spreads a remote `form`. That includes sign-in, search and one-field forms. It replaces form actions, `onsubmit` handlers that call a `command`, and manual `fetch` calls.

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

### Ask first: HTTP/2 or a broadcaster

Each distinct `query.live` call (function plus argument) holds one connection open. Over HTTP/1.1, browsers allow about six connections per origin, **shared by all tabs**. In a test page with ten live queries, HTTP/1.1 connected six and an ordinary query then hung. Over HTTP/2 all ten connected and the query answered.

The choice shapes hosting and every live feature. As soon as a project needs `query.live`, during planning and before writing any live code, ask the user through the harness's question tool:

| Option | Choose when | Cost |
| --- | --- | --- |
| **HTTP/2** | You control the proxy or host that browsers connect to | HTTPS in development, HTTP/2 at the public edge |
| **Broadcaster** | Some users will reach the app over HTTP/1.1, such as plain `http://` on a local network | More code: one stream, numbered events, a listener per page |

Recommend HTTP/2 when the host supports it. Record the answer in the project's `AGENTS.md` or an ADR, and follow it without asking again. Both use the [event bus](#event-bus). With HTTP/2, write each live read as shown in [One live read](#one-live-read). Otherwise build the [broadcaster](#broadcaster-one-querylive-for-everything).

### HTTP/2 setup

Browsers only use HTTP/2 over HTTPS, and Vite serves it as soon as [`server.https`](https://vite.dev/config/server-options#server-https) is set. Use one [`mkcert`](https://github.com/FiloSottile/mkcert) certificate per machine, shared by every project from `~/.certs`. Remove `@vitejs/plugin-basic-ssl` if the project has it: its self-signed certificate always triggers a browser warning.

If `~/.certs/localhost.pem` and `~/.certs/localhost-key.pem` both exist, skip to the config. Otherwise install `mkcert` (`winget install FiloSottile.mkcert` or `brew install mkcert`). `mkcert -install` makes the machine trust a new certificate authority, so ask the user to run it themselves. Then create the certificate, in Bash or PowerShell:

```sh
mkdir "$HOME/.certs"  # skip if it exists
mkcert -cert-file "$HOME/.certs/localhost.pem" -key-file "$HOME/.certs/localhost-key.pem" localhost 127.0.0.1 ::1
```

Never copy, share or commit `localhost-key.pem` or mkcert's `rootCA-key.pem`. Anyone with the root key can impersonate any site to that machine.

```ts
// vite.config.ts
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

// Shared mkcert certificate; without it the dev server stays on HTTP/1.1.
const cert = join(homedir(), '.certs', 'localhost.pem');
const key = join(homedir(), '.certs', 'localhost-key.pem');
const hasCert = existsSync(cert) && existsSync(key);

export default defineConfig(({ isPreview }) => ({
	// Preview inherits `server.https`, and Playwright runs it over HTTP.
	server: { https: hasCert && !isPreview && !process.env.VITEST ? { cert, key } : undefined },
	plugins: [sveltekit()]
}));
```

Merge this into the existing config and keep its plugins and `sveltekit(...)` options.

- The dev URL becomes `https://`, and `http://` stops answering on that port. Update `ORIGIN`, Better Auth's base URL and trusted origins, and OAuth callbacks for development.
- Vitest and `vite preview` stay on HTTP, so Playwright keeps its `http://` `baseURL`. Those runs have the HTTP/1.1 connection limit, so check pages with many live reads on the dev server.
- This covers development only. `adapter-node` serves HTTP/1.1, so in production put a proxy or CDN in front that speaks HTTP/2 to browsers and passes streamed responses through without buffering.

Verify both environments: `performance.getEntriesByType('navigation')[0].nextHopProtocol` in the browser console must be `h2` or `h3`, and a live update must arrive immediately.

### Event bus

Live reads learn about changes from PostgreSQL's `LISTEN`/`NOTIFY`, so a change made on one app instance reaches the streams on all of them.

`src/lib/server/events.ts`

```ts
import { EventEmitter, on } from 'node:events';

import { db } from '#lib/server/db/index.ts';
import { logger } from '#lib/server/logger.ts';

/** IDs only. Readers load the data through a service. */
export type AppEvent =
	| { type: 'sync' }
	| { type: 'access.changed'; userId: string }
	| { type: 'post.changed'; id: string }
	| { type: 'message.created'; id: string };

const CHANNEL = 'app_events';

// One listener per open stream, so no cap.
const emitter = new EventEmitter().setMaxListeners(0);
let listening: Promise<unknown> | undefined;

const listen = () =>
	(listening ??= db.$client
		.listen(
			CHANNEL,
			(payload) => emitter.emit('event', JSON.parse(payload)),
			// Runs on every (re)connect. Events sent while disconnected are lost, so everyone reads again.
			() => emitter.emit('event', { type: 'sync' })
		)
		.catch((cause) => {
			listening = undefined;
			throw cause;
		}));

async function* read(events: AsyncIterable<unknown[]>, signal: AbortSignal) {
	try {
		for await (const [event] of events) yield event as AppEvent;
	} catch (cause) {
		if (!signal.aborted) throw cause;
	}
}

export const Events = {
	/** Call after the write commits. A failure is logged, because the write itself succeeded. */
	async emit(event: AppEvent) {
		try {
			await db.$client.notify(CHANNEL, JSON.stringify(event));
		} catch (cause) {
			const type = cause instanceof Error ? cause.name : 'Unknown';
			logger.error({ event: event.type, type }, 'Event not sent');
		}
	},

	/** Resolves once PostgreSQL is listening. Read the first value after that, and always call `close`. */
	async subscribe(request: AbortSignal) {
		const controller = new AbortController();
		const signal = AbortSignal.any([request, controller.signal]);
		const events = on(emitter, 'event', { signal });
		const close = () => controller.abort();
		try {
			await listen();
		} catch (cause) {
			close();
			throw cause;
		}
		return { events: read(events, signal), close };
	}
};
```

The owning service emits after a successful write, for example in `PostService.publish`:

```ts
const updated = await PostQuery.publishDraft(id, user.id);
if (!updated) return 'conflict';
await Events.emit({ type: 'post.changed', id });
return 'published';
```

- Emit `access.changed` whenever a user's role, membership or session is changed or revoked.
- Unit tests of a service that emits need `vi.mock('#lib/server/events.ts', () => ({ Events: { emit: vi.fn() } }))`.
- `LISTEN` needs a direct PostgreSQL connection. It doesn't work through PgBouncer in transaction mode.
- If the user chose another database, replace `NOTIFY` with Redis pub/sub. On a single app instance, calling `emitter.emit` directly is enough.

### One live read

Treat an event as a signal to read again through the service, so every update is authorized afresh. Look up the user again for each read, because a stream can outlive its session. Add this to `AuthService`:

```ts
/** For streams: reads the session from the database, and sets no cookies because the response has already started. */
async currentUser(headers: Headers) {
	const session = await auth.api.getSession({
		headers,
		query: { disableCookieCache: true, disableRefresh: true }
	});
	return session?.user;
}
```

```ts
export const watchPost = query.live(PostIdSchema, async function* (id) {
	const { locals, request } = getRequestEvent();
	const userId = locals.user?.id;
	const source = await Events.subscribe(request.signal);
	const read = async () => {
		const post = await PostService.view(await AuthService.currentUser(request.headers), id);
		if (!post) error(404, 'Post not found');
		return post;
	};
	try {
		yield await read();
		for await (const event of source.events) {
			const changed = event.type === 'post.changed' && event.id === id;
			const access = event.type === 'access.changed' && event.userId === userId;
			if (changed || access || event.type === 'sync') yield await read();
		}
	} finally {
		source.close();
	}
});
```

Subscribe before the first read so no change slips between them. Test that revoking access ends the stream while the post itself stays unchanged.

### Broadcaster: one `query.live` for everything

Open **one** `query.live` in the root layout, and let an event emitter pass its events to ordinary queries. One connection per tab remains, so many open tabs can still reach the HTTP/1.1 limit.

For each event, a page does one of two things:

- **Refresh the query.** This is the default. The event carries only an ID, and the read is authorized again.
- **Apply the new data** with `query.set(...)`, such as appending a chat message. This saves a request, for frequent and small updates.

A live stream is not an event log: if events arrive faster than the client handles them, only the latest is kept. Number the events, and refresh when one is missing.

`src/lib/remotes/live.remote.ts`

```ts
import type { LiveEvent } from '#lib/schema/live.schema.ts';

import { getRequestEvent, query } from '$app/server';

import { Events } from '#lib/server/events.ts';
import { AuthService } from '#lib/server/services/auth.service.ts';
import { LiveService } from '#lib/server/services/live.service.ts';

export const liveEvents = query.live(async function* () {
	const { locals, request } = getRequestEvent();
	const userId = locals.user?.id;
	const source = await Events.subscribe(request.signal);
	const stream = crypto.randomUUID();
	let seq = 0;
	try {
		yield { stream, seq, event: { type: 'sync' } as LiveEvent };
		for await (const appEvent of source.events) {
			const user = await AuthService.currentUser(request.headers);
			// The session ended, so the stream does too.
			if (user?.id !== userId) return;
			const event = await LiveService.forViewer(user, appEvent);
			if (event) yield { stream, seq: ++seq, event };
		}
	} finally {
		source.close();
	}
});
```

`src/lib/server/services/live.service.ts`

```ts
import type { Viewer } from '#lib/permissions.ts';
import type { LiveEvent } from '#lib/schema/live.schema.ts';
import type { AppEvent } from '#lib/server/events.ts';

import { MessageService } from '#lib/server/services/message.service.ts';

export const LiveService = {
	/** What this viewer may receive, or undefined for nothing. */
	async forViewer(user: Viewer, event: AppEvent): Promise<LiveEvent | undefined> {
		switch (event.type) {
			case 'sync':
			case 'post.changed':
				return event;
			case 'access.changed':
				return event.userId === user?.id ? { type: 'sync' } : undefined;
			case 'message.created': {
				const message = await MessageService.view(user, event.id);
				return message ? { type: 'message.created', message } : undefined;
			}
		}
	}
};
```

An event that carries data goes through an authorizing service read first, here `MessageService.view`. An ID-only event goes to everyone, so a page also learns that a post was deleted or hidden, and the refresh it triggers is authorized as usual. If the existence of an ID is itself sensitive, check access here too.

Every event costs one session lookup per open stream, so emit only what pages use.

`src/lib/schema/live.schema.ts`

```ts
export type MessageView = { id: string; chatId: string; text: string };

export type LiveEvent =
	| { type: 'sync' }
	| { type: 'post.changed'; id: string }
	| { type: 'message.created'; message: MessageView };
```

`src/lib/live.ts`

```ts
import type { LiveEvent } from '#lib/schema/live.schema.ts';

import { liveEvents } from '#lib/remotes/live.remote.ts';

type Listener = (event: LiveEvent) => void;
const listeners = new Set<Listener>();

export function onLive(listener: Listener) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

/** Call once, from `onMount` in the root layout. Rejects when the server ends the stream with an error. */
export async function runLive() {
	let last: { stream: string; seq: number } | undefined;
	for await (const { stream, seq, event } of liveEvents()) {
		const complete = last?.stream === stream && seq === last.seq + 1;
		last = { stream, seq };
		// A new connection or a skipped number means events were missed.
		const next: LiveEvent = complete ? event : { type: 'sync' };
		for (const listener of listeners) listener(next);
	}
}
```

A chat page, where `getMessages` is an ordinary `query`:

```svelte
<script lang="ts">
	const chatId = $derived(page.params.id!);
	const messages = $derived(getMessages(chatId));

	$effect(() => {
		const chat = chatId;
		const list = messages;
		return onLive((event) => {
			if (event.type === 'sync') return void list.refresh();
			if (event.type !== 'message.created' || event.message.chatId !== chat) return;
			// `set` cancels a read in flight, so read again instead of appending.
			if (!list.ready || list.loading) return void list.refresh();
			if (list.current.some((message) => message.id === event.message.id)) return;
			list.set([...list.current, event.message]);
		});
	});
</script>

{#each messages.current ?? [] as message (message.id)}<p>{message.text}</p>{/each}
```

- Every listener refreshes its query on `sync`. That covers reconnects and missed events.
- Read `messages.current` here instead of awaiting the query, so the listener is attached before the first response arrives.
- The ID check matters because the sender can receive a message twice: once from their own `form` response, and once from the stream.
- When `runLive()` rejects, tell the user that live updates have stopped. After sign-in or sign-out, do a full page load so the stream starts with the new session.
