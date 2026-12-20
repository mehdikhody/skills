# Navigation and application layout

Use this guide for application shells, sidebars, navigation hierarchies, workspace/team switching, and responsive navigation.

## Sidebar page blocks

Sixteen complete sidebar page examples are available under `../examples/blocks/sidebar-01/` through `sidebar-16/`. Each folder has a `+page.svelte` and one or more components. Start with the page file to see the shell composition, then inspect `components/app-sidebar.svelte` and any supporting navigation components.

The set includes variations involving search, version selection, nested navigation, projects, teams/workspaces, user controls, secondary navigation, calendar/date controls, settings, and multi-region sidebar layouts. The exact supporting component set is visible in each folder; do not assume all variants share the same structure.

## Focused sidebar component demos

- `../examples/blocks/demo-sidebar.svelte`
- `../examples/blocks/demo-sidebar-controlled.svelte`
- `../examples/blocks/demo-sidebar-header.svelte`
- `../examples/blocks/demo-sidebar-footer.svelte`
- `../examples/blocks/demo-sidebar-group.svelte`
- `../examples/blocks/demo-sidebar-group-action.svelte`
- `../examples/blocks/demo-sidebar-group-collapsible.svelte`
- `../examples/blocks/demo-sidebar-menu.svelte`
- `../examples/blocks/demo-sidebar-menu-action.svelte`
- `../examples/blocks/demo-sidebar-menu-badge.svelte`
- `../examples/blocks/demo-sidebar-menu-collapsible.svelte`
- `../examples/blocks/demo-sidebar-menu-sub.svelte`
- `../examples/blocks/demo-sidebar-icon.svelte`

Use these when the task is about one sidebar behavior rather than a complete app shell.

## Full dashboard shell

`../examples/blocks/dashboard-01/+page.svelte` is a complete dashboard composition with a sidebar provider, inset content region, site header, KPI/section cards, interactive chart, and data table. Its sidebar implementation lives in `../examples/blocks/dashboard-01/components/app-sidebar.svelte`.

## Gallery sidebar cards

- `../examples/gallery/cards/shortcuts.svelte` — quick-action surface.
- `../examples/domain-gallery/cards/sidebar-nav.svelte` — domain-specific navigation card.

## Layout guidance

- Keep primary navigation, contextual navigation, and account controls visually distinct.
- Use collapsible groups for long information architectures; do not bury high-frequency destinations unnecessarily.
- Preserve a visible mobile navigation affordance and test narrow layouts. Inspect the example's `+page.svelte` as well as the sidebar component to understand how the shell responds.
- Use the target project's Sidebar components and provider/state model. Do not copy a provider API from these examples into a project with a different shadcn-svelte version without checking its installed component API.
