# Svelte 5 State Management

## Use runes for component reactivity

- `$state` declares reactive state.
- `$derived` expresses a value derived from state/props.
- `$effect` synchronizes with an external system; it is not a general-purpose replacement for derived values or event handlers.
- `$props` declares component input.
- `$bindable` should be used sparingly when the child genuinely needs two-way binding.

Prefer built-in Svelte state over a store abstraction for new Svelte 5 code unless an existing API or cross-framework integration calls for stores.

## Extract reusable reactive logic

Move substantial reactive logic into `.svelte.ts` modules when it has its own lifecycle, state machine, or can be tested independently. Export a small class or factory when that makes state ownership clearer. Keep the module's public API explicit.

```ts
// order-draft.svelte.ts
import { SvelteMap } from 'svelte/reactivity';

export class OrderDraftState {
  quantities = new SvelteMap<string, number>();
  submitting = $state(false);
  errorMessage = $state<string | null>(null);

  constructor(private readonly getStock: (id: string) => number) {}

  setQuantity(id: string, value: number) {
    const stock = this.getStock(id);
    const next = Math.max(0, Math.min(Math.trunc(value), stock));
    if (next === 0) this.quantities.delete(id);
    else this.quantities.set(id, next);
  }

  totalCount = $derived(
    [...this.quantities.values()].reduce((sum, quantity) => sum + quantity, 0)
  );
}
```

Import the Svelte collection classes (`SvelteMap`, `SvelteSet`) from `svelte/reactivity` when reactive collection behavior is required. Do not assume native `Map` mutations are deeply reactive.

## Avoid accidental state copies

If a child receives a changing prop and needs to compute from it, use the prop directly in a `$derived` expression. If it needs a local editable draft, make that ownership explicit and define when the draft resets or syncs. Avoid an unconditional `$effect(() => local = prop)` that can erase user edits on unrelated parent updates.

## Context

Use `setContext`/`getContext` for values shared through a component subtree, such as a form controller or layout capability. Wrap the context key and typed get/set functions in a small module when several components share it. Avoid using context as a hidden global service locator.

Use Runed for Svelte-aware utilities when they reduce repeated lifecycle code or make a reactive pattern clearer. Relevant use cases include `watch`, `resource`, `PersistedState`, `FiniteStateMachine`, `StateHistory`, `Debounced`, `Throttled`, `PressedKeys`, `ElementSize`, `useIntersectionObserver`, and `useSearchParams` from `runed/kit`. Prefer one clear watcher over effects that hide dependency tracking, and ensure every subscription/observer has lifecycle cleanup. See [Utility Libraries](utility-libraries.md) for categories and examples.

## Persisted browser state

Persist only non-sensitive preferences, and keep values serializable. Define defaults and handle malformed or older stored values. Consider cross-tab synchronization where it matters. Never store session tokens, authorization decisions, or server-trusted data in local storage.

## Effects and cleanup

Use effects for synchronization with external systems such as browser APIs, subscriptions, observers, or imperative widgets. Clean up listeners and subscriptions. Avoid reading mutable external state in ways that create an implicit effect loop. Prefer event handlers for user actions and `$derived` for pure calculations.
