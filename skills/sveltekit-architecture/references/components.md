# Svelte Components and UI Boundaries

## Component responsibilities

Use components to encapsulate meaningful presentation, interaction, or reusable composition. A component should have a clear contract and one primary responsibility. Keep trivial markup in its parent rather than splitting every element into a file.

Suggested locations:

```text
src/lib/components/
  ui/          # shared design-system primitives
  layouts/     # app shell, navigation, headers, sidebars
  pages/       # larger route-level views
  orders/      # feature widgets and domain-specific UI
```

## Props in, callbacks out

Use Svelte 5 `$props()` with a declared TypeScript interface. Pass data and callbacks into a view; report user intent through callbacks. Avoid importing services, DB modules, environment variables, or remote runtime functions into reusable components.

```svelte
<script lang="ts">
  import { Button } from '#lib/components/ui/button';

  interface Props {
    title: string;
    busy?: boolean;
    onSave: () => void | Promise<void>;
  }

  let { title, busy = false, onSave }: Props = $props();
</script>

<section aria-labelledby="panel-title">
  <h2 id="panel-title">{title}</h2>
  <Button disabled={busy} onclick={onSave}>
    {busy ? 'Saving…' : 'Save'}
  </Button>
</section>
```

Prefer callback names that describe intent (`onSave`, `onSelect`, `onFilterChange`) rather than leaking implementation details (`onFetchOrder`, `onPostRemote`). The route/controller decides how the callback is implemented.

## UI primitives

If the project uses shadcn-svelte, compose its primitives for buttons, fields, dialogs, tables, menus, and other shared patterns. Treat generated UI primitives as application code: review them, keep their API consistent, and update them deliberately. Do not create a second design system through ad hoc raw elements and one-off styles.

Semantic native HTML remains appropriate for page structure and elements that are not represented by a shared primitive. Do not sacrifice correct semantics merely to wrap every tag.

## Accessibility

- Prefer semantic HTML and accessible names.
- Associate labels and descriptions with controls.
- Ensure every interactive control is keyboard operable with a visible focus indicator.
- Do not use color as the only status signal.
- Manage focus when opening/closing dialogs and after destructive actions.
- Provide status, error, and loading messages that assistive technology can perceive.
- Respect reduced-motion preferences.
- Ensure touch targets and spacing work on small screens.

## State and events

Use local `$state` for component-owned transient state and `$derived` for values derived from state/props. Avoid copying props into state with `$effect` unless the component intentionally owns a synchronized draft. Prefer controlled props and callbacks when the parent must own the source of truth.

Do not mutate objects owned by a parent unless the prop contract explicitly permits it. Use keyed each blocks for lists with stable identity. Keep event handlers narrow and avoid hidden side effects in markup expressions.

## Styling

Prefer design tokens and semantic utility classes over arbitrary values repeated across components. Use responsive layouts, logical CSS properties for RTL, and component variants for recurring visual differences. Keep focus, hover, disabled, pending, error, and selected states consistent.

## Storybook is required for visible component work

Every reusable component and feature widget that has meaningful variants or interaction should have a Storybook story. Add stories for default, loading/pending, empty, error, disabled/read-only, selected, long-content, and theme/RTL states as applicable. Develop and review the visible result in Storybook, not against the live SvelteKit application. See [Storybook](storybook.md) and [UI review](ui-review.md).
