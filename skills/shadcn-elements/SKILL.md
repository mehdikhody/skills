---
name: shadcn-elements
description: UI design and component-pattern reference skill containing 68 shadcn/ui-sdk cards from preview and preview-02. Use when an agent needs concrete layout, card, chart, form, navigation, state, or domain-specific UI examples.
---

# Shadcn Elements

Use this skill as a **visual and interaction-pattern reference** when designing or building React / shadcn/ui interfaces. It contains 68 card examples copied from `apps/v4/registry/bases/ui-sdk/blocks/preview/cards/` (33 cards) and `apps/v4/registry/bases/ui-sdk/blocks/preview-02/cards/` (35 cards).

## How to use this skill

1. Find the UI pattern you need in the agent router table below.
2. Open only the 1–3 relevant card files under `references/`.
3. Borrow the layout, spacing, visual hierarchy, component composition, and interaction pattern.
4. Adapt imports, icon library, theme tokens, RTL/LTR direction, copy, and data to the target project.

Do not load the entire `references/` directory into context.

## Agent Router Table

| Card Path | Description & Use Case |
|---|---|
| `references/activate-agent-dialog.tsx` | Dialog/card for activating or enabling an AI agent with confirmation controls. |
| `references/analytics-card.tsx` | Metric summary and analytics card with trend indicators and compact chart/data layout. |
| `references/anomaly-alert.tsx` | Alert card highlighting an anomaly, warning, or unusual system event with action buttons. |
| `references/assign-issue.tsx` | Workflow card for assigning an issue/task to a user with picker/selection controls. |
| `references/bar-chart-card.tsx` | Bar chart visualization card for comparing categorical or time-series data. |
| `references/bar-visualizer.tsx` | Compact animated/segmented bar visualizer card (e.g., audio levels or activity intensity). |
| `references/book-appointment.tsx` | Scheduling/appointment booking card with date/time selection and confirmation. |
| `references/codespaces-card.tsx` | Developer workspace/codespaces status card showing environments and quick actions. |
| `references/contributions-activity.tsx` | Activity feed / contribution history timeline card. |
| `references/contributors.tsx` | Team/contributors list card with avatars, names, and roles/counts. |
| `references/environment-variables.tsx` | Key-value environment variables editor/list card with secret handling. |
| `references/feedback-form.tsx` | User feedback submission form card with rating/category and message fields. |
| `references/file-upload.tsx` | Drag-and-drop / file picker upload card with file status display. |
| `references/github-profile.tsx` | Developer/user profile card with avatar, bio, stats, and action buttons. |
| `references/icon-preview-grid.tsx` | Grid showcasing icons and icon treatments for design-system reference. |
| `references/invite-team.tsx` | Team invitation card with email input, role selector, and invite action. |
| `references/invoice.tsx` | Structured invoice card with line items, totals, and billing details. |
| `references/live-waveform.tsx` | Live audio waveform visualization card for voice/media interfaces. |
| `references/no-team-members.tsx` | Empty state card for when no team members exist, with a primary call to action. |
| `references/not-found.tsx` | 404 / not-found state card with helpful message and recovery link/action. |
| `references/observability-card.tsx` | System observability / monitoring card displaying service health or logs/metrics. |
| `references/pie-chart-card.tsx` | Pie/donut chart card for displaying proportional breakdowns. |
| `references/report-bug.tsx` | Bug report form card with structured fields and submit/cancel actions. |
| `references/shipping-address.tsx` | Checkout/account shipping address form card with standard address fields. |
| `references/shortcuts.tsx` | Keyboard shortcuts reference card grouping keys and actions. |
| `references/skeleton-loading.tsx` | Loading placeholder card using skeleton primitives. |
| `references/sleep-report.tsx` | Health/wellness sleep summary report card with metrics and breakdown. |
| `references/style-overview.tsx` | Design-system overview card showing colors, surfaces, borders, and component styling. |
| `references/typography-specimen.tsx` | Typography specimen card displaying font families, weights, sizes, and hierarchy. |
| `references/ui-elements.tsx` | Showcase card of core UI primitives (buttons, badges, inputs, toggles, controls). |
| `references/usage-card.tsx` | Resource/API usage and quota progress card with limit indicators. |
| `references/visitors.tsx` | Visitor traffic analytics card with headline count and trend chart. |
| `references/weekly-fitness-summary.tsx` | Weekly fitness/activity summary card with progress and daily breakdown. |
| `references/account-access.tsx` | Account access and security permissions card (roles, sessions, or access controls). |
| `references/album-card.tsx` | Media/music album card with artwork, title, artist, and playback/metadata controls. |
| `references/card-overview.tsx` | Financial/payment card overview showing card details, balance, or status. |
| `references/catalog-toolbar.tsx` | Toolbar card with search, filters, sorting, and view actions for a catalog/list. |
| `references/claimable-balance.tsx` | Payout/balance card highlighting a claimable amount and claim action button. |
| `references/contribution-history.tsx` | Historical contributions/activity chart or list card. |
| `references/cover-art.tsx` | Cover art upload/preview card for media, releases, or tracks. |
| `references/dividend-income.tsx` | Investment dividend income summary card with earnings metrics and chart. |
| `references/empty-connect-bank.tsx` | Empty state card prompting the user to connect a bank account. |
| `references/empty-distribute-track.tsx` | Empty state card prompting a creator to distribute their first track/release. |
| `references/empty-explore-catalog.tsx` | Empty state card encouraging users to explore a catalog when nothing is selected/listed. |
| `references/faq.tsx` | FAQ accordion/list card for answering common questions. |
| `references/front-door.tsx` | Smart-home front door status/lock control card. |
| `references/index-investing.tsx` | Index investing / portfolio allocation card with performance indicators. |
| `references/kitchen-island.tsx` | Smart-home lighting/device control card for a kitchen island or room. |
| `references/loading-card.tsx` | Loading state card with spinner or progress indicator. |
| `references/new-milestone.tsx` | Goal/milestone creation or achievement card. |
| `references/notification-settings.tsx` | Notification preferences card with toggle switches for channels/events. |
| `references/payments.tsx` | Payments summary/list card showing payment statuses and actions. |
| `references/payout-threshold.tsx` | Payout threshold configuration card with slider/input and save control. |
| `references/power-usage.tsx` | Energy/power consumption card with usage metrics and visualization. |
| `references/preferences.tsx` | General user preferences/settings card with toggles and selectors. |
| `references/qr-connect.tsx` | QR code connection/pairing card for linking a device or app. |
| `references/receiving-method.tsx` | Payout/receiving method selection card (bank, card, wallet). |
| `references/recent-transactions.tsx` | Recent transactions list/table card with amounts, dates, and statuses. |
| `references/release-catalog.tsx` | Media/music release catalog card listing items with metadata and actions. |
| `references/roller-shades.tsx` | Smart-home roller shades position/control card. |
| `references/savings-progress.tsx` | Savings goal progress card with progress bar and target amount. |
| `references/savings-targets.tsx` | Multiple savings targets breakdown card. |
| `references/sidebar-nav.tsx` | Compact sidebar navigation card with grouped links and active state. |
| `references/social-links.tsx` | Social profile links management/display card. |
| `references/stock-performance.tsx` | Stock/asset performance card with price change and chart. |
| `references/syncing-state.tsx` | Syncing/in-progress status card indicating active background synchronization. |
| `references/transfer-funds.tsx` | Funds transfer form card with source/destination accounts and amount input. |
| `references/upcoming-payments.tsx` | Upcoming scheduled payments list card with due dates and amounts. |
