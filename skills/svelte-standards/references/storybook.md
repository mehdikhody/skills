# Storybook for Svelte

Use Storybook when a project has reusable UI components that benefit from isolated development, documented APIs, or a catalog of variants and states. It is optional; do not add it to projects without that need.

## Install

Run from the project root:

```sh
npx sv add storybook
```

This Svelte CLI add-on runs Storybook's initializer and provides the framework's default configuration. For SvelteKit projects, use the SvelteKit framework when prompted; for standalone Svelte + Vite projects, use Svelte + Vite. The initializer may detect the framework automatically.

The initializer adds Storybook dependencies, `.storybook/` configuration, scripts, and example stories. Review the generated files and keep or remove the examples as useful. Do not separately install `@storybook/addon-svelte-csf` for a new setup; Svelte CSF is built into Storybook's Svelte frameworks.

## Run and build

```sh
npm run storybook
npm run build-storybook
```

Storybook opens locally for development. The build outputs to `storybook-static/` by default.

## Write stories

- Add `*.stories.ts` files for reusable components and their meaningful variants, states, and sizes.
- Use Storybook's type-safe CSF story format and document component props and usage where they help consumers.
- Load the app's global CSS and fonts through `.storybook/preview.ts` when the initializer does not already include them. Keep stories representative of the app's real theme, direction, and design tokens.
- Use stories to review appearance and states. Configure a visual testing tool separately if you need visual regression checks.

## SvelteKit limits

Storybook renders components in the browser without the SvelteKit server. Its SvelteKit framework mocks `$app/forms`, `$app/navigation`, and `$app/state`, but server-only modules, private environment variables, and remote functions are not available in stories. Keep stories focused on UI components; mock server-dependent data at the component boundary. See [SvelteKit framework support](https://storybook.js.org/docs/get-started/frameworks/sveltekit/?renderer=svelte) for the full supported-module list.

## Official guides

- [Svelte CLI Storybook add-on](https://svelte.dev/docs/cli/storybook)
- [Storybook for Svelte + Vite](https://storybook.js.org/docs/get-started/frameworks/svelte-vite/?renderer=svelte)
- [Storybook for SvelteKit](https://storybook.js.org/docs/get-started/frameworks/sveltekit/?renderer=svelte)
