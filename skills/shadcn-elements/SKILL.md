---
name: shadcn-elements
description: UI design and component-pattern reference skill containing 69 focused UI cards, 27 full-page/layout blocks, 70 chart examples, and calendar examples from shadcn/ui. Use when an agent needs concrete layout, card, chart, calendar, form, auth, sidebar, dashboard, or state examples.
---

# Shadcn Elements

Use this skill as a **visual and interaction-pattern reference** when designing or building React / shadcn/ui interfaces.

## How to use this skill

1. Pick the category you need from the router table below.
2. Open the matching router (`cards.md`, `blocks.md`, `charts.md`, or `calendars.md`).
3. Read only the 1–3 exact `.tsx` files you need.
4. Check [adaptation-notes.md](references/adaptation-notes.md) before copying code so imports, icon libraries, demo data, and RTL/theme tokens match the target project.

Do not load the entire `references/` directory into context.

## Route by Category

| When you are building... | Read this router | Contents |
|---|---|---|
| Individual cards, widgets, forms, empty/loading states, settings, analytics, finance, media, or smart-home UI | [cards.md](references/cards.md) | 69 card components in `references/cards/` (including `preview-03.tsx`) |
| Full dashboards, login/signup pages, or app shell / sidebar navigation layouts | [blocks.md](references/blocks.md) | 27 bundled single-file blocks in `references/blocks/` (`dashboard-01`, `login-01`–`05`, `signup-01`–`05`, `sidebar-01`–`16`) |
| Area, bar, line, pie/donut, radar, radial charts, or custom chart tooltips | [charts.md](references/charts.md) | 70 chart examples in `references/charts/` |
| Basic or Hijri/RTL calendars | [calendars.md](references/calendars.md) | 2 calendar examples in `references/calendars/` |
| Import remapping, icon library swaps, demo data replacement, or RTL/theme notes | [adaptation-notes.md](references/adaptation-notes.md) | Adaptation guide |
