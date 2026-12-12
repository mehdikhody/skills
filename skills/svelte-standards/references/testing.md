# Svelte testing

## Test levels

| Level | Tool | What to test |
|---|---|---|
| Unit | Vitest | Utilities, stores, and business logic. |
| Component | Vitest + `vitest-browser-svelte` | Component behavior, user interactions, conditional rendering, form validation, events, callbacks, and edge cases. |
| Visual | Storybook, with visual test tooling when needed | Component appearance, variants, and important states; use a configured visual test tool for visual regression checks. |
| E2E | Playwright | Complete user workflows. |

Use Storybook when a project has reusable components. Develop components in isolation, document their APIs, and explore variants and states. Storybook complements component tests and live page review; it does not replace either.

Before writing a component test, check whether you are really testing logic inside the component. Extract reactive logic into a `.svelte.ts` module and unit-test it first. Write a component test only for views with real branching, interaction, or states (skip trivial wrappers).

Never create `*.fixtures.ts` files. Keep plain test data inline in each test file, typed with `satisfies` where a contract applies.

## Setup

`npx sv add "vitest=usages:unit,component"` configures Vitest browser mode (`vitest-browser-svelte` and `@vitest/browser-playwright`) for `src/**/*.svelte.{test,spec}.{js,ts}` and a Node project for plain `*.test.ts` files. Co-locate `<name>.svelte.test.ts` beside the `.svelte` or `.svelte.ts` file it tests so Vitest compiles runes.

## Runes unit tests

Test `.svelte.ts` logic with `$state`, `$effect.root`, and `flushSync`. Effects run asynchronously after a microtask, so wrap effect tests in `$effect.root`, call `flushSync()` before asserting, and call the returned cleanup function at the end.

`logger.svelte.test.ts`

```ts
import { flushSync } from 'svelte';
import { expect, it, onTestFinished } from 'vitest';

import { logger } from './logger.svelte.ts';

it('tracks reactive updates', () => {
	let count = $state(0);
	let log!: number[];

	const cleanup = $effect.root(() => {
		log = logger(() => count);
	});
	onTestFinished(cleanup);

	flushSync();
	expect(log).toEqual([0]);

	count = 1;
	flushSync();
	expect(log).toEqual([0, 1]);
});
```

## Component tests

Mount components in real Chromium with `vitest-browser-svelte` (`await render(Component, { props: ... })`), query via accessible locators (`screen.getByRole(...)`, `screen.getByText(...)`), assert with `await expect.element(...)`, and verify callbacks with `vi.fn()`. Cover the meaningful visible states the component's props allow (default, pending, failed, read-only, empty, loading, long text).

`Counter.svelte.test.ts`

```ts
import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';

import Counter from './Counter.svelte';

it('increments and reports changes', async () => {
	const onchange = vi.fn();
	const screen = await render(Counter, { props: { initial: 1, onchange } });
	const button = screen.getByRole('button', { name: 'Increment' });

	await button.click();
	await expect.element(screen.getByText('Count: 2')).toBeVisible();
	expect(onchange).toHaveBeenCalledWith(2);
});
```

## Wrapper components

When testing two-way bindings (`$bindable`), context (`setContext`), or snippet props, create a small `<Component>.test.svelte` wrapper component for the test and render that wrapper instead of trying to drive bindings or snippets imperatively.

## Running tests

Run unit and component tests with `npx vitest run` (or `npx vitest run <file>`). For full-app flows, use Playwright E2E tests.
