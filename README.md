# mehdikhody/skills

My agent skills — platform-, harness-, and model-agnostic working standards and project setup skills.

## Install

With the [`skills` CLI](https://github.com/vercel-labs/skills) (Claude Code, Codex, Cursor, OpenCode, Antigravity, …):

```sh
npx skills add mehdikhody/skills
```

As a Claude Code plugin:

```sh
/plugin marketplace add mehdikhody/skills
/plugin install mehdikhody-skills@mehdikhody-skills
```

## My skills

| Skill | What it does |
| --- | --- |
| [`standards`](skills/standards/SKILL.md) | Core working standards for every session across any agent harness or model: use `caveman` for lower read/write token usage; ask all grilling questions (`grilling`, `grill-me`, `grill-with-docs`) through the harness's structured question tool; use `ponytail` before writing code; use `caveman-commit` and logical commits without AI attribution; maintain `CHANGELOG.md` with Keep a Changelog 1.1.0. Auto-installs any missing required skill. |
| [`svelte-standards`](skills/svelte-standards/SKILL.md) | Frontend working standards for Svelte 5 apps (extends `standards`): `shadcn-svelte` and `shadcn-svelte-extras` components only; cross-viewport design (`frontend-design`, `web-design-guidelines`, `ui-taste`, `ios-design`); selective Svelte runes and Vitest browser component testing (`references/testing.md`); structured 5-phase live UI/UX review (`references/ui-review.md`); idiomatic TypeScript patterns via `design-patterns-ts`; and one-time project setup (`references/setup.md`: `sv` add-ons, `shadcn-svelte init --preset b1f2J64kkE`, `vazirmatn` for `fa`). |
| [`sveltekit-standards`](skills/sveltekit-standards/SKILL.md) | Design, implement and review layered SvelteKit 3 features using Better Auth, CASL, Drizzle, Zod v4 and Pino. Covers routes and prop-only views, remote functions (`query`, `form`, `command`), HTTP/2-only `query.live` with PostgreSQL `LISTEN`/`NOTIFY` (`references/live.md`), service/policy/query layering, and Vitest + Playwright tests. Delegates UI components, Svelte testing, and UI review to `svelte-standards`. |
| [`design-patterns-ts`](skills/design-patterns-ts/SKILL.md) | GoF design patterns with idiomatic TypeScript alternatives (creational, structural, behavioral), cloned from `avbel/ai-skills` and referenced by `svelte-standards`. |
| [`setup-project`](skills/setup-project/SKILL.md) | Universal agent tooling foundation for any project folder (works standalone and as the base step of framework setup skills): installs `standards`, `find-skills`, `mattpocock/skills`, `caveman`, `caveman-commit` and `ponytail` (latest via `npx skills add`); configures `setup-matt-pocock-skills` (GitHub issues and PRs, default triage labels, single-context `GLOSSARY.md` + `docs/adr/`); sets up `graphify`; creates `AGENTS.md`, `CLAUDE.md`, `CHANGELOG.md` and `.gitignore` skill-link exclusions; commits following `standards`. Invoke with `/setup-project`. |
| [`setup-sveltekit`](skills/setup-sveltekit/SKILL.md) | Scaffolds a new SvelteKit 3 app on top of `setup-project`: relays every interactive CLI prompt (`sv create`, `sv add`, `drizzle-kit push`, `shadcn-svelte init --preset b1f2J64kkE`) to the user through the harness's structured question tool with recommended defaults; installs `svelte-standards` and `sveltekit-standards` (plus their companion skills); configures `vazirmatn` if `fa` is chosen; applies minimal architecture wiring (`#lib/*` imports, `zod`/`pino`, `#lib/server/logger.ts`, Drizzle tables folder, and `AGENTS.md` imports); runs format/lint/check and commits following `standards`. Invoke with `/setup-sveltekit`. |
| [`setup-tauri`](skills/setup-tauri/SKILL.md) | Scaffolds a new Tauri app with a SvelteKit frontend (`npm create tauri-app@latest`, recommended `sveltekit-ts` static SPA), layers `setup-project` on top (git, `standards`, Matt Pocock config, `graphify`), relays all interactive `sv add` (`tailwindcss`, `ai-tools`, `eslint`, `mdsvex`, `paraglide`, `prettier`, `playwright`, `vitest`) and `shadcn-svelte init --preset b1f2J64kkE` (`$lib` aliases) prompts via the harness's structured question tool, installs `svelte-standards` (and `vazirmatn` for `fa`), ignores `src-tauri/target/`, verifies frontend checks and `cargo check`, and commits following `standards`. Invoke with `/setup-tauri`. |
| [`rowplay`](skills/rowplay/SKILL.md) | Create and import RowPlay browser macros, bind spreadsheet rows, and diagnose or retry failed rows. |
