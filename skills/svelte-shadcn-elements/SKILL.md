---
name: svelte-shadcn-elements
description: UI inspiration and implementation-reference skill for building polished Svelte interfaces with shadcn-svelte-style components. Use when an agent needs examples for forms, authentication, navigation, dashboards, charts, calendars, data tables, product cards, empty states, or other application UI.
---

# Svelte Shadcn Elements

Use this skill as a **visual and interaction-pattern reference** when designing or implementing Svelte application UI. It contains 328 Svelte/TypeScript examples organized into three collections, plus focused guides that route you to the smallest relevant set of examples.

This is an inspiration/reference skill, not a UI component package or a guarantee that every example can be pasted into the current project unchanged.

## How to use this skill

1. Identify the UI problem being solved (for example: a sign-in form, collapsible app sidebar, analytics chart, or empty state).
2. Follow the routing table below and open the relevant reference guide.
3. Read one to three exact `.svelte` examples before composing the interface. Read the parent `+page.svelte` and nearby component files when an example is a multi-file block.
4. Borrow the useful layout, hierarchy, component composition, responsive behavior, and interaction idea. Adapt names, content, data, and styling to the product.
5. Match the host repository's installed Svelte version, shadcn-svelte components, import aliases, icon library, and Tailwind conventions. Do not copy imports or dependencies blindly.

Do not load the entire examples directory into context. The guides below are the router; the example files are the source of truth for each pattern.

## Route by UI intent

| When you are building... | Read this guide first | Best starting examples |
|---|---|---|
| Theme, visual style, typography, primitive controls, icon treatment | [Design system and visual language](references/design-system.md) | `examples/gallery/cards/style-overview.svelte`, `typography-specimen.svelte`, `ui-elements.svelte` |
| Login, registration, verification / OTP, or structured forms | [Forms and authentication](references/forms-and-authentication.md) | `examples/blocks/login-01/`, `signup-01/`, `otp-01/`; `examples/blocks/new-components-01/` |
| App shell, sidebar, navigation groups, workspace switcher, responsive layout | [Navigation and layout](references/navigation-and-layout.md) | `examples/blocks/sidebar-01/` through `sidebar-16/`, `examples/blocks/demo-sidebar*.svelte` |
| Dashboard, KPI cards, tables, transactions, invoices, operational views | [Dashboards and data surfaces](references/dashboards-and-data.md) | `examples/blocks/dashboard-01/`, `examples/gallery/cards/analytics-card.svelte`, `invoice.svelte` |
| Area, bar, line, pie, radar, radial charts or chart tooltips | [Charts and data visualization](references/charts-and-data-visualization.md) | `examples/blocks/chart-*.svelte` |
| Calendar, date picker, scheduling, or calendar inside a sidebar | [Calendars and scheduling](references/calendars-and-scheduling.md) | `examples/blocks/calendar-01.svelte` through `calendar-32.svelte` |
| Empty, loading, syncing, error, alert, or no-results state | [Empty, loading, and feedback states](references/states-feedback-and-errors.md) | `examples/gallery/cards/skeleton-loading.svelte`, `not-found.svelte`; `examples/domain-gallery/cards/empty-*.svelte` |
| A focused settings, team, developer, analytics, or workflow card | [General UI cards](references/general-ui-cards.md) | `examples/gallery/cards/` |
| Finance, savings, investments, payments, creator/music, or connected-home surfaces | [Domain-specific patterns](references/domain-experiences.md) | `examples/domain-gallery/cards/` |
| Field, item, input group, button group, spinner, or newer shadcn-svelte components | [New component demonstrations](references/new-component-demos.md) | `examples/blocks/new-components-01/` |
| Need the exact filename or want to browse all 328 examples | [Complete example index](references/example-index.md) | All files under `examples/` |
| Need to understand imports, framework assumptions, or adaptation constraints | [Implementation notes](references/implementation-notes.md) | Any example; especially `examples/blocks/dashboard-01/` |

## Collections

- **`examples/blocks/`** — focused component demos and multi-file application blocks: 32 calendars, chart variations, dashboard, login/signup/OTP pages, sidebar patterns, and newer component demos.
- **`examples/gallery/`** — general application UI cards for developer tools, teams, analytics, forms, feedback, loading, billing, and visual-system exploration.
- **`examples/domain-gallery/`** — domain-oriented cards for payments, savings, investing, music/catalog management, connected-home controls, account settings, and related states.

## Agent guidance

- Treat examples as design references. Preserve the user's actual product requirements over the sample copy or fictional data.
- Prefer existing shadcn-svelte primitives in the target project. Compose primitives consistently rather than inventing a parallel design system.
- Keep layout and responsive behavior intentional: inspect the surrounding example, not only the isolated card, when page composition matters.
- Make interactive controls genuinely functional in the target app. Many gallery examples use static demo data or illustrative controls; wire real state, validation, persistence, and actions as required.
- Retain accessible labels, input types, focus behavior, keyboard operation, and useful empty/error messaging when adapting patterns.
- Never imply an example has been compiled or tested in the host repository unless it actually has been.
