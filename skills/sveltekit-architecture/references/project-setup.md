# Project Setup and Framework Configuration

## Confirm versions first

For a new project, use the official Svelte CLI and choose the SvelteKit template and add-ons needed by the application. For an existing project, inspect the package manifest and lockfile before running setup or migration commands.

SvelteKit 3 changed configuration and minimum dependency expectations. Use the current [SvelteKit 3 migration guide](https://svelte.dev/docs/kit/migrating-to-sveltekit-3) rather than copying a config from an older project. The installed release and lockfile are authoritative for commands and API availability.

## Vite configuration

In SvelteKit 3, configure the framework through the SvelteKit Vite plugin in `vite.config.ts`. A minimal outline is:

```ts
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()]
});
```

Add adapter, compiler, and experimental options only when the project needs them. In particular, enabling async Svelte or Remote Functions is an explicit architectural decision; see [Remote Functions](remote-functions.md).

## Path alias

SvelteKit 3 uses the `#lib` alias convention. If the project follows this layout, define the matching package subpath import in `package.json`:

```json
{
  "imports": {
    "#lib/*": "./src/lib/*"
  }
}
```

Use the same canonical alias in the project and its TypeScript/ESLint configuration. Avoid maintaining multiple aliases that point to the same directory. Check how the bundler and TypeScript resolve package imports in the installed Node/Vite versions.

## Server/client lint boundary

SvelteKit protects server-only modules during normal application builds, but test tooling may build a different module graph. Add lint restrictions that prevent browser-facing components and shared modules from value-importing `#lib/server/*`, private environment modules, DB clients, and adapter SDKs.

A separate rule can keep domain modules free of database, service, network, and environment imports. Keep exceptions narrow and documented. Do not assume lint configuration replaces the framework's server-only checks.

## Formatting and generated assets

Configure formatter and linter ignores for generated build output, static generated assets, and migration artifacts only where appropriate. Do not ignore source directories merely to silence a rule. Keep generated component registries and framework config under version control when they represent application setup.

## Preferred application utilities

When the corresponding capability is needed, use these project-standard packages rather than introducing overlapping alternatives:

```bash
npm install rate-limiter-flexible svelte-guard runed lodash pino
npm install -D @types/lodash pino-pretty
```

For the Redis-backed rate-limiter example, install `ioredis` if the project does not already have a compatible Redis client:

```bash
npm install ioredis
```

Notes:

- `rate-limiter-flexible` includes TypeScript declarations; no `@types` package is needed.
- `svelte-guard` v2 targets SvelteKit 3 and Svelte 5; use its v1 release for SvelteKit 2.
- `runed` is built for Svelte 5 and includes its own declarations.
- Lodash types are provided by `@types/lodash`, installed as a development dependency.
- `pino-pretty` is for readable development output; production logs should remain structured JSON.
- These commands show the package set used by this architecture. Inspect the existing lockfile and add only what the project is missing.

## UI development environment

Use Storybook as the standard environment for building, inspecting, and reviewing visible UI. Configure the SvelteKit framework integration, app styles, fonts, themes, breakpoints, and required context providers. Maintain stories for reusable components, page views, and application layouts. Visual review belongs inside Storybook; do not switch to inspecting a running SvelteKit application for UI work. See [Storybook](storybook.md) and [UI review](ui-review.md).

Install and configure shadcn-svelte or another component system only when the product needs a shared design system. Select a theme/preset that matches the app's brand, accessibility, and contrast requirements. Add Storybook testing add-ons when they improve the project's workflow, but keep Storybook itself as the required UI review environment.

## Official documentation

- [Svelte documentation](https://svelte.dev/docs/svelte)
- [SvelteKit documentation](https://svelte.dev/docs/kit)
- [Svelte CLI](https://svelte.dev/docs/cli)
- [SvelteKit configuration](https://svelte.dev/docs/kit/configuration)
- [SvelteKit migration to v3](https://svelte.dev/docs/kit/migrating-to-sveltekit-3)
- [SvelteKit server-only modules](https://svelte.dev/docs/kit/server-only-modules)
