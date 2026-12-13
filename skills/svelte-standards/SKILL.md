---
name: svelte-standards
description: "Svelte 5 frontend standards: shadcn-svelte UI components, cross-viewport design, selective Vitest runes/component tests, live UI review, and idiomatic TypeScript patterns (design-patterns-ts). Extends standards."
---

# Svelte frontend standards

Extends [`standards`](../standards/SKILL.md) for Svelte 5 frontend work. Follow both in every session.

If companion skills, `sv` add-ons, `components.json`, or `vazirmatn` (for `fa`) are missing, read [`references/setup.md`](references/setup.md). For Storybook installation and project setup, read [`references/storybook.md`](references/storybook.md).

## 1. UI components (`shadcn-svelte` & `shadcn-svelte-extras`)

Build all UI from `shadcn-svelte` components (follow the `shadcn-svelte` skill):

- Add components with `npx shadcn-svelte@latest add <component>`, never by hand.
- Use no raw `<button>`, `<input>`, `<select>`, `<textarea>`, or `<table>` outside `src/lib/components/ui`.
- If `shadcn-svelte` lacks a component, check [shadcn-svelte-extras](https://shadcn-svelte-extras.com/) and install with:
  ```sh
  npx shadcn-svelte@latest add https://shadcn-svelte-extras.com/r/<name>.json
  ```
  Extras land in `src/lib/components/ui` and share its raw-element exemption.
- If neither library fits, ask the user through the harness's structured question tool before hand-building or installing another UI library.

## 2. Frontend design

Apply `frontend-design`, `web-design-guidelines`, `ui-taste`, and `ios-design` across **all viewports**. Precedence when they disagree: `shadcn-svelte` tokens & primitives first, `ios-design` for app-shell navigation in interactive apps, and `web-design-guidelines` / `ui-taste` / `frontend-design` for visual polish, contrast, and accessibility.

- **App-shell pattern (`ios-design`, for interactive apps):**
  - **Mobile:** bottom tab bar, full-width content, bottom sheets (`Drawer`).
  - **Tablet and desktop (`md:` and up):** adapt to a sidebar (`Sidebar`), capped content width, and side panels (`Sheet`) or centered modals (`Dialog`).
  - Build app-shell pieces from `shadcn-svelte` components; account for `env(safe-area-inset-*)` and `viewport-fit=cover` in `src/app.html`.
- **Visual polish & accessibility:** follow `frontend-design`, `ui-taste`, and `web-design-guidelines` for typography, spacing, color harmony, focus states, and keyboard navigation.

## 3. Testing and component development

Follow [`references/testing.md`](references/testing.md): extract reactive logic into `.svelte.ts` modules and unit-test with `$effect.root`/`flushSync` first; write `vitest-browser-svelte` component tests (`*.svelte.test.ts`) selectively for views with real branching, interaction, or states; use `*.test.svelte` wrappers for `$bindable`, context, or snippets; keep test data inline (no `*.fixtures.ts`). Use Storybook when a project has reusable components to develop them in isolation, document their APIs, and show variants and important states. Use configured visual test tooling for visual regression checks; Storybook alone is a component catalog, not a visual regression test.

## 4. UI review (`agent-browser`)

After any visible UI change, run [`references/ui-review.md`](references/ui-review.md) against the running app (`npm run dev`, or `npm run tauri dev` for Tauri). Never claim a UI change works without inspecting it live.

## 5. TypeScript design patterns (`design-patterns-ts`)

When designing or refactoring non-trivial TypeScript modules or `.svelte.ts` reactive classes, consult [`design-patterns-ts`](../design-patterns-ts/SKILL.md) (`id: design-patterns-ts`). Prefer idiomatic TypeScript constructs (functions, closures, module-level instances) over class hierarchies, and follow `ponytail` — do not introduce a pattern until complexity earns it.
