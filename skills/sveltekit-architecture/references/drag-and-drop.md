# Drag-and-Drop and Sortable Interfaces

Use drag-and-drop only when direct manipulation meaningfully improves the task. Always provide a keyboard-accessible alternative such as move-up/move-down controls or an explicit ordering menu.

If the project uses `@dnd-kit/svelte` and `@dnd-kit/helpers`, check the installed package API and Svelte version before using examples. The package's attachment-based API requires a compatible Svelte release.

## Component ownership

Create one child component per sortable row when the drag library requires a stateful sortable instance. Avoid constructing sortable instances inline in a parent `{#each}` when list reordering can recreate instances and break tracking or animation.

Pass reactive values through getters if the library expects options to remain live:

```svelte
<script lang="ts">
  import { createSortable } from '@dnd-kit/svelte/sortable';

  let { id, index, disabled = false }: {
    id: string;
    index: number;
    disabled?: boolean;
  } = $props();

  const sortable = createSortable({
    get id() { return id; },
    get index() { return index; },
    get disabled() { return disabled; }
  });
</script>

<li {@attach sortable.attach}>
  <button
    type="button"
    {@attach sortable.attachHandle}
    {disabled}
    aria-label={`Move item ${id}`}
  >
    Move
  </button>
</li>
```

## Optimistic reorder workflow

1. Capture the original ordered IDs at drag start.
2. Apply optimistic movement while dragging if it improves feedback.
3. On drop, submit the intended final order to the service.
4. If the server rejects the change, restore the previous order and show a useful message.
5. Disable additional reorders while the save is pending, or use revision-based conflict handling.

The service must verify the actor can reorder the collection, the submitted IDs belong to the same authorized scope, no required items are missing/duplicated, and the order is persisted atomically. Never trust the client to provide a complete or valid ordering.

## Accessibility and touch

- Provide an accessible drag handle name and focus indicator.
- Do not make the entire row the only activator if it contains buttons or links.
- Support keyboard reordering and touch input.
- Keep touch gestures from blocking ordinary page scrolling unnecessarily.
- Announce reorder success/failure and the resulting position where appropriate.
