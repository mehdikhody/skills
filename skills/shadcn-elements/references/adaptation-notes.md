# Adaptation Notes

These references come from two shadcn/ui registry sources:
- **`references/cards/`** — sourced from `apps/v4/registry/bases/ui-sdk/blocks/{preview,preview-02}/cards/` (and `bases/base/blocks/preview-03/` for `preview-03.tsx`).
- **`references/blocks/`**, **`references/charts/`**, **`references/calendars/`** — sourced from `apps/v4/registry/new-york-v4/`.

Do not paste imports blindly. Adapt each example to the target project:

## 1. Remap Imports

| Reference import | Replace with (typical app) |
|---|---|
| `@/registry/new-york-v4/ui/*` | `@/components/ui/*` |
| `@/registry/bases/ui-sdk/ui/*` | `@/components/ui/*` |
| `@/registry/bases/base/ui/*` | `@/components/ui/*` |
| `@/registry/new-york-v4/blocks/<name>/components/*` | Local component paths (already bundled inside `references/blocks/<name>.tsx`) |
| `@/registry/bases/ui-sdk/lib/utils` or `@/registry/new-york-v4/lib/utils` | `@/lib/utils` |

## 2. Icon Libraries

- Examples use **`IconPlaceholder`** (in `ui-sdk` cards) or **`lucide-react`** (in `new-york-v4` blocks/charts).
- Swap icon imports to the host project's installed library (e.g. `@tabler/icons-react` or `lucide-react`) rather than adding a second icon package.

## 3. Replace Static Demo Data & Wire State

- Most cards and charts contain hardcoded arrays, placeholder avatars, and fictional names/numbers.
- Replace demo data with real props, loader/query results, or types from the target app.
- Wire buttons, dialogs, toggles, filters, and form submissions to real handlers and validation.

## 4. Theme, Fonts & RTL

- Keep Tailwind semantic tokens (`bg-background`, `bg-card`, `text-muted-foreground`, `border-border`, `bg-primary`, `--chart-1`..`--chart-5`) so themes work in both light and dark mode.
- When the target app supports RTL, prefer logical spacing/alignment classes (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `text-end`).
