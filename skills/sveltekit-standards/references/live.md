# Live reads (`query.live`)

Every live read uses `query.live` over **HTTP/2**. Never build a custom broadcaster, SSE/WebSocket `+server.ts` endpoint, `EventSource`, or `setInterval` polling.

Each distinct `query.live` call (function plus argument) holds one stream open. Over HTTP/1.1, browsers allow only ~6 connections per origin across all tabs, so ordinary queries hang. Over HTTP/2, streams multiplex over one connection.

## HTTP/2 setup (required)

Browsers only use HTTP/2 over HTTPS, and Vite serves it as soon as [`server.https`](https://vite.dev/config/server-options#server-https) is set. Use one [`mkcert`](https://github.com/FiloSottile/mkcert) certificate per machine, shared by every project from `~/.certs`. Remove `@vitejs/plugin-basic-ssl` if present: its self-signed certificate always triggers a browser warning.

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
- `adapter-node` serves HTTP/1.1, so in production put a proxy or CDN in front that speaks HTTP/2 to browsers and passes streamed responses through without buffering.

Verify both environments: `performance.getEntriesByType('navigation')[0].nextHopProtocol` in the browser console must be `h2` or `h3`, and a live update must arrive immediately.

## Event bus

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
	| { type: 'post.changed'; id: string };

const CHANNEL = 'app_events';

// One listener per open stream, so no cap.
const emitter = new EventEmitter().setMaxListeners(0);
let listening: Promise<unknown> | undefined;

const listen = () =>
	(listening ??= db.$client
		.listen(
			CHANNEL,
			(payload) => {
				try {
					emitter.emit('event', JSON.parse(payload));
				} catch (cause) {
					const type = cause instanceof Error ? cause.name : 'Unknown';
					logger.error({ type }, 'Malformed event payload');
				}
			},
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

## Live read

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
