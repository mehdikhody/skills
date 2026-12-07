# UI: routes, views and component tests

Keep simple single-use screens in `+page.svelte`. When UI is reused or has branching, interaction or states worth testing in isolation, extract a **view** that renders from props and reports intent through callbacks — importing no remote, `$app/*` module or server code. The **route** supplies real data. Component tests follow [`svelte-standards`](../../svelte-standards/references/testing.md) with inline data (no `*.fixtures.ts` files). Every `<form>` follows the [form rule](remote.md#forms).

## View

In the app, replace the plain `<button>` below with `shadcn-svelte`'s `Button` per `svelte-standards`.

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

The server computes `canPublish`. The view shows that decision, and the service checks it again on submission. Keep the `onMount` ready-gate for `command()` buttons only; leave `<form>` submit buttons enabled so progressive enhancement still works before hydration.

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

<svelte:boundary>
	<PostCard
		post={await getPost(id)}
		onpublish={publish}
		pending={publishPost.pending > 0}
		failure={failedId === id ? 'Could not confirm publication. Reload to check.' : undefined}
	/>
	{#snippet pending()}
		<p>Loading…</p>
	{/snippet}
	{#snippet failed(_error, reset)}
		<p role="alert">Could not load post.</p>
		<button onclick={reset}>Retry</button>
	{/snippet}
</svelte:boundary>
```

SvelteKit reuses the page component when only `id` changes. Capturing `target` keeps a failure on post A from appearing on post B. The message says "could not confirm" because the write may have committed before the response was lost.

`publishPost.pending` counts every call in flight. In a list, track pending IDs per row.

## Component test

Follow [`svelte-standards`](../../svelte-standards/references/testing.md): extract reactive logic into `.svelte.ts` unit tests first, and write a co-located `<Component>.svelte.test.ts` browser test when a view has meaningful states or interactions. Keep test data inline and typed with `satisfies` so contract changes fail the type check.

`src/lib/components/PostCard.svelte.test.ts`

```ts
import type { PostView } from '#lib/schema/post.schema.ts';

import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import PostCard from '#lib/components/PostCard.svelte';

const draft = {
	id: 'f197e9f4-65a2-4e65-aac6-1924177c73e9',
	title: 'Field notes',
	body: 'The first rain arrived before sunrise.',
	published: false,
	canPublish: true
} satisfies PostView;

const published = { ...draft, published: true, canPublish: false } satisfies PostView;
const noop = () => {};

it('publishes a draft on click', async () => {
	const onpublish = vi.fn();
	const screen = await render(PostCard, { props: { post: draft, onpublish } });
	const button = screen.getByRole('button', { name: 'Publish' });

	await expect.element(button).toBeEnabled();
	await button.click();
	expect(onpublish).toHaveBeenCalledOnce();
});

it('blocks a second click while pending', async () => {
	const screen = await render(PostCard, { props: { post: draft, pending: true, onpublish: noop } });
	const button = screen.getByRole('button', { name: 'Publishing…' });

	await expect.element(button).toBeDisabled();
});

it('announces a failure', async () => {
	const screen = await render(PostCard, {
		props: { post: draft, failure: 'Connection lost. Try again.', onpublish: noop }
	});

	await expect.element(screen.getByRole('alert')).toHaveTextContent('Connection lost');
});

it('offers no action when read only', async () => {
	const screen = await render(PostCard, { props: { post: published, onpublish: noop } });

	await expect.element(screen.getByText('Published', { exact: true })).toBeVisible();
	await expect.element(screen.getByRole('button', { name: 'Publish' })).not.toBeInTheDocument();
});
```

- Run component tests with `npx vitest run`.
