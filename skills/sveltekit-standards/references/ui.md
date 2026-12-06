# UI: routes, views and stories

A **view** renders from props and reports intent through callbacks. It imports no remote, `$app/*` module or server code, so a route and a story can both mount it. The **route** supplies real data. The **story** supplies fixtures. Every `<form>` follows the [form rule](remote.md#forms).

## View

`src/lib/components/PostCard.svelte`

```svelte
<script lang="ts">
	import type { PostView } from '#lib/schema/post.schema.ts';

	import { onMount } from 'svelte';

	let { post, onpublish, pending = false, failure }: {
		post: PostView;
		onpublish: () => void;
		pending?: boolean;
		failure?: string;
	} = $props();

	// A click on server-rendered HTML is lost until the handler is attached.
	let ready = $state(false);
	onMount(() => { ready = true; });
</script>

<article>
	<h1>{post.title}</h1>
	<p>{post.published ? 'Published' : 'Draft'}</p>
	<p>{post.body}</p>
	{#if post.canPublish}
		<button disabled={!ready || pending} onclick={onpublish}>
			{pending ? 'Publishing…' : 'Publish'}
		</button>
	{/if}
	{#if failure}<p role="alert">{failure}</p>{/if}
</article>
```

The server computes `canPublish`. The view shows that decision, and the service checks it again on submission.

## Route

`src/routes/posts/[id]/+page.svelte`

```svelte
<script lang="ts">
	import { page } from '$app/state';

	import PostCard from '#lib/components/PostCard.svelte';
	import { getPost, publishPost } from '#lib/remotes/post.remote.ts';

	const id = $derived(page.params.id!);
	let failedId = $state<string>();

	async function publish() {
		const target = id;
		failedId = undefined;
		try {
			await publishPost(target);
		} catch {
			if (id === target) failedId = target;
		}
	}
</script>

<PostCard
	post={await getPost(id)}
	onpublish={publish}
	pending={publishPost.pending > 0}
	failure={failedId === id ? 'Could not confirm publication. Reload to check.' : undefined}
/>
```

SvelteKit reuses the page component when only `id` changes. Capturing `target` keeps a failure on post A from appearing on post B. The message says "could not confirm" because the write may have committed before the response was lost.

`publishPost.pending` counts every call in flight. In a list, track pending IDs per row.

## Histoire setup

Svelte 5 and SvelteKit 3 support exists only in the 1.0 betas. Install exact versions and upgrade on purpose:

```sh
npm i -D -E histoire@1.0.0-beta.3 @histoire/plugin-svelte@1.0.0-beta.3
npm i -D vitest@^5.1.1 @vitest/browser-playwright@^5.1.1 playwright
npx playwright install chromium
npx svelte-kit sync
```

Keep `vitest` and `@vitest/browser-playwright` on the same version. A matched Vitest 4 pair works from 4.1.10.

`histoire.config.ts`

```ts
import { fileURLToPath } from 'node:url';

import { HstSvelte } from '@histoire/plugin-svelte';
import { defineConfig } from 'histoire';

export default defineConfig({
	plugins: [HstSvelte()],
	setupFile: '/src/histoire.setup.ts',
	vite: {
		resolve: {
			alias: [
				// Svelte 5.60+ resolves this to an empty stub in Histoire's Node story collector.
				{
					find: 'svelte/internal/init-operations',
					replacement: fileURLToPath(
						new URL('./node_modules/svelte/src/internal/init-operations.js', import.meta.url)
					)
				}
			]
		},
		plugins: [
			// On Windows, story tests import "C:/..." in the browser, which needs Vite's /@fs/ prefix.
			{
				name: 'histoire-windows-story-import',
				enforce: 'pre',
				transform(code, id) {
					if (process.platform !== 'win32' || this.environment.name !== 'client') return;
					if (!id.includes('plugin-svelte/dist/collect/index.js')) return;
					return code.replace(
						/import\(\/\* @vite-ignore \*\/\s*(\w+)\.moduleId\)/,
						"import(/* @vite-ignore */ '/@fs/' + $1.moduleId)"
					);
				}
			}
		]
	}
});
```

Both workarounds were verified with Histoire 1.0.0-beta.3, Svelte 5.60.2 and Vite 8.4.1. Svelte 5.59 and earlier don't need the alias. After each Histoire upgrade, remove the workarounds one at a time, and keep a removal if `npx histoire build` and `npx histoire test` still pass. Check the plugin's removal on Windows.

`src/histoire.setup.ts` loads the app's global stylesheet, so stories get the real tokens and fonts:

```ts
import './routes/layout.css';
```

Add `.histoire/` to `.gitignore`.

## Fixtures

`src/lib/components/post.fixtures.ts`

```ts
import type { PostView } from '#lib/schema/post.schema.ts';

export const draft = {
	id: 'f197e9f4-65a2-4e65-aac6-1924177c73e9',
	title: 'Field notes',
	body: 'The first rain arrived before sunrise.',
	published: false,
	canPublish: true
} satisfies PostView;

export const published = { ...draft, published: true, canPublish: false } satisfies PostView;
```

Use fixed dates, IDs and text so screenshots stay comparable. Typing fixtures as the response contract makes a contract change fail the type check here.

## Story

Place `<Component>.story.svelte` beside its component, with one `Hst.Variant` per visible state.

`src/lib/components/PostCard.story.svelte`

```svelte
<script lang="ts">
	import type { Hst as HstApi } from '@histoire/plugin-svelte';
	import type { PostView } from '#lib/schema/post.schema.ts';

	import { onTest } from 'histoire/client';
	import { expect, it } from 'vitest';

	import PostCard from '#lib/components/PostCard.svelte';
	import { draft, published } from '#lib/components/post.fixtures.ts';

	let { Hst }: { Hst: HstApi } = $props();
	let post = $state<PostView>({ ...draft });

	const long = { ...draft, title: 'Field notes from a very long season '.repeat(4) };
	const noop = () => {};

	onTest(({ canvas, variant }) => {
		const button = () => canvas.querySelector('button');

		if (variant.title === 'Draft') {
			it('publishes on click', async () => {
				await expect.poll(() => button()?.disabled).toBe(false);
				button()!.click();
				await expect.poll(() => canvas.textContent).toContain('Published');
				expect(button()).toBeNull();
			});
		}
		if (variant.title === 'Pending') {
			it('blocks a second click', () => {
				expect(button()?.textContent).toContain('Publishing…');
				expect(button()?.disabled).toBe(true);
			});
		}
		if (variant.title === 'Failed') {
			it('announces the failure', () => {
				expect(canvas.querySelector('[role=alert]')?.textContent).toContain('Connection lost');
			});
		}
		if (variant.title === 'Read only') {
			it('offers no action', () => {
				expect(canvas.textContent).toContain('Published');
				expect(button()).toBeNull();
			});
		}
	});
</script>

<Hst.Story title="Post/PostCard">
	<Hst.Variant title="Draft">
		<PostCard {post} onpublish={() => (post = { ...published })} />
	</Hst.Variant>
	<Hst.Variant title="Pending">
		<PostCard post={draft} pending onpublish={noop} />
	</Hst.Variant>
	<Hst.Variant title="Failed">
		<PostCard post={draft} failure="Connection lost. Try again." onpublish={noop} />
	</Hst.Variant>
	<Hst.Variant title="Read only">
		<PostCard post={published} onpublish={noop} />
	</Hst.Variant>
	<Hst.Variant title="Long text">
		<PostCard post={long} onpublish={noop} />
	</Hst.Variant>
</Hst.Story>
```

- Histoire's docs show `export let Hst`. Use `$props()`, because `sv` projects force runes mode. Alias the type, because a type and a prop both named `Hst` fail to parse.
- `onTest` runs once per variant, and each test gets a fresh mount. Query through `canvas`, and poll for changes that follow an interaction.
- Snapshots and fake timers fail inside `onTest`. Put those tests in a regular Vitest file.
- Cover each state the component can show: default, pending, failed, read-only, empty, loading and long text. Add a right-to-left variant when the app supports an RTL locale.

`npx histoire test` runs every story test. If it reports `$app/tsconfig` missing, run `npx svelte-kit sync`.
