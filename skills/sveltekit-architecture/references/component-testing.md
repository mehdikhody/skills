# Svelte Component and Reactive-State Testing

## Choose the right level

| Test level | Tool | Best use |
|---|---|---|
| Pure unit | Vitest in Node | Utility functions, domain rules, state transitions, parsers |
| Reactive module | Vitest with Svelte runtime | `.svelte.ts` logic using runes or reactive collections |
| Component | Vitest browser mode with a Svelte renderer | User interaction, conditional UI, forms, callbacks, accessible behavior |
| Visual exploration and UI review | Storybook | Component, page, and layout stories; responsive and theme variants |
| Story interaction | Storybook interaction tests | Repeatable user interactions and visible state transitions |

Before writing a browser test, ask whether the behavior is really a calculation or state transition. Extract it into a pure module or `.svelte.ts` and unit-test it. Skip brittle tests for pass-through wrappers with no logic or interaction.

## Runes tests

For reactive modules that use effects, create an effect root, flush the Svelte scheduler before asserting, and always dispose the effect root.

```ts
import { flushSync } from 'svelte';
import { expect, it, onTestFinished } from 'vitest';

it('reacts to a state change', () => {
  let value = $state(1);
  let seen: number[] = [];

  const cleanup = $effect.root(() => {
    $effect(() => {
      seen.push(value);
    });
  });
  onTestFinished(cleanup);

  flushSync();
  expect(seen).toEqual([1]);

  value = 2;
  flushSync();
  expect(seen).toEqual([1, 2]);
});
```

Keep tests aligned with the Svelte runtime version installed by the project; scheduling behavior and helpers can evolve.

## Component tests

Use a real browser DOM when the component relies on browser APIs, focus, layout, or user interaction. Query by accessible role/name or label rather than brittle CSS selectors. Assert visible outcomes and callback payloads.

```ts
import { expect, it, vi } from 'vitest';
import { render, screen } from 'vitest-browser-svelte';
import Counter from './Counter.svelte';

it('increments and reports the new value', async () => {
  const onchange = vi.fn();
  await render(Counter, { props: { initial: 1, onchange } });

  await screen.getByRole('button', { name: 'Increment' }).click();
  await expect.element(screen.getByText('Count: 2')).toBeVisible();
  expect(onchange).toHaveBeenCalledWith(2);
});
```

Use the APIs provided by the project's installed `vitest-browser-svelte` version; helper imports can differ across releases.

## Wrappers for Svelte-only contracts

For components that require `$bindable`, context, or snippet props, create a tiny test wrapper that supplies the real binding/context. Test the behavior through the wrapper rather than reaching into the component's internal state.

## What to assert

Focus on visible, observable behavior:

- user actions and callback arguments
- validation and error messages
- pending state and disabled controls
- empty, loaded, and failed states
- keyboard interaction and accessible names
- focus behavior when dialogs or menus open and close

Avoid tests that merely assert implementation details or duplicate the framework's own compiler/runtime tests.

## Storybook interaction coverage

Use Storybook stories as reusable examples of UI states and add interaction tests for important user workflows: opening/closing a menu, submitting a form, selecting a row, moving between wizard steps, or dismissing a dialog. Keep fixtures deterministic. Storybook interaction tests do not replace unit tests for domain rules or integration tests for server services.

All visual UI review is performed within Storybook. Do not start the live application to review component, page, or layout styling; see [UI review](ui-review.md).
