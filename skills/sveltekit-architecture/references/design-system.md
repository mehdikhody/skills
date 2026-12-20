# Design System and UI Foundations

## Establish one source of truth

If the project uses shadcn-svelte, keep shared primitives under `src/lib/components/ui/` and use the project's installed component registry and CLI for adding components. Review generated code before committing it. Do not copy component source from random snippets when the project already has a configured registry and theme.

Use `shadcn-svelte-extras` only when its component fills a real gap and is compatible with the installed Svelte/shadcn setup. If neither source fits, build a small accessible component that follows the existing design tokens rather than adding a second UI framework without a reason.

## Tokens before one-off styles

Define semantic tokens for surfaces, foregrounds, borders, muted text, primary action, destructive action, and focus. Components should consume these tokens so themes remain coherent. Avoid hard-coded colors that fail in dark mode or high-contrast settings.

Use consistent spacing, typography, radii, elevation, and control heights. Establish component variants for repeated differences rather than sprinkling conditional CSS across pages.

## Responsive behavior

Design at narrow widths first, then expand. Test at least a narrow phone viewport and a typical desktop viewport. Avoid horizontal overflow, clipped labels, inaccessible off-canvas controls, and fixed elements that cover the on-screen keyboard.

Use logical CSS properties such as `margin-inline` and `padding-inline` for bidirectional layouts. Keep layout direction separate from locale language metadata.

## Themes and RTL

When the application supports RTL locales:

- Set the document's correct `lang` and `dir` values.
- Use logical properties and direction-aware icons where needed.
- Check alignment, form-field order, navigation, drawers, and data tables in RTL.
- Load a locale-appropriate font only for the relevant language range and retain a suitable fallback for Latin text.
- Test mixed-direction identifiers, email addresses, phone numbers, and numeric data.

For example, a Persian locale may use a Persian-first font stack while falling back to the product's Latin UI font. Keep that decision in global theme CSS rather than duplicating it in components.

## Accessibility baseline

Target WCAG 2.2 AA where applicable. Ensure text contrast, keyboard access, focus visibility, semantic headings, control labels, status announcements, and reduced-motion behavior. A color token is not accessible merely because it looks good in a screenshot; verify actual foreground/background pairs.

## Do not over-customize generated primitives

Keep local component modifications intentional and small. If a generated primitive needs a one-off product-specific behavior, prefer a wrapper or composition at the feature layer. Avoid forking the base component for a single screen unless the shared primitive itself is wrong.
