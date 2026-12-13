# Svelte frontend setup

Read this when setting up a Svelte 5 project or when companion skills, `sv` add-ons, `components.json`, or Persian typography are missing.

## 1. Required frontend companion skills

Ensure the frontend design, component, and browser-verification skills are installed in `.agents/skills/`. If any are missing and the environment is online/writable, install them immediately (otherwise tell the user what to install):

```sh
npx -y skills add https://github.com/anthropics/skills --skill frontend-design -y
npx -y skills add https://github.com/vercel-labs/agent-skills --skill web-design-guidelines -y
npx -y skills add https://uizze.sh/ -y
npx -y skills add https://github.com/huntabyte/shadcn-svelte --skill shadcn-svelte -y
npx -y skills add https://github.com/vercel-labs/agent-browser --skill agent-browser -y
npx -y skills add mehdikhody/skills --skill design-patterns-ts -y
```

(`https://uizze.sh/` installs both `ui-taste` and `ios-design`.)

## 2. Frontend `sv` add-ons

Recommended frontend add-ons via `npx sv add` (the user may add or drop any during setup):

- `npx sv add ai-tools`
- `npx sv add eslint`
- `npx sv add mdsvex`
- `npx sv add paraglide`
- `npx sv add playwright`
- `npx sv add prettier`
- `npx sv add tailwindcss`
- `npx sv add "vitest=usages:unit,component"`
- `npx sv add storybook` (optional; see [`storybook.md`](storybook.md))

Keep installed skills and graph output ignored by formatter and linter:
- `.prettierignore`: `/.agents/`, `/.claude/skills/`, `/graphify-out/`
- `eslint.config.js`: `{ ignores: ['.agents/', '.claude/skills/', 'graphify-out/'] }`

## 3. `shadcn-svelte` initialization

When `components.json` is not present yet, initialize `shadcn-svelte` with preset `b1f2J64kkE` and the project's lib alias (`#lib` when `package.json` `"imports"` defines it, otherwise `$lib`). Point `--css` at the Tailwind CSS entry file (`src/routes/layout.css` in SvelteKit, `src/app.css` in Tauri/Vite-Svelte). Keep aliases single-quoted so the shell never expands `$lib`:

```sh
npx -y shadcn-svelte@latest init --preset b1f2J64kkE --css src/routes/layout.css --lib-alias '#lib' --components-alias '#lib/components' --utils-alias '#lib/utils' --hooks-alias '#lib/hooks' --ui-alias '#lib/components/ui'
```

If this install needs user input, ask the user via the harness's structured question tool (or concisely in chat if unavailable).

### Persian font (`fa` locale)

When `fa` is one of the Paraglide locales, configure `vazirmatn` after `shadcn-svelte init` (since init rewrites the CSS entry file):

1. `npm i vazirmatn`
2. In the Tailwind CSS entry file, right after `@import 'tailwindcss';`, add:
   ```css
   @import 'vazirmatn/Vazirmatn-Variable-font-face.css';
   ```
3. Add an unlayered rule at the end of the CSS entry file so Persian pages use `'Vazirmatn'` first while Latin characters fall back to the preset's Latin font:
   ```css
   html:lang(fa) body,
   html:lang(fa) .font-sans,
   html:lang(fa) .font-heading {
   	font-family: 'Vazirmatn', 'Roboto Variable', sans-serif;
   }
   ```
