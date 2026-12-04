# Zenos starter templates

Five independent TypeScript starters using React 19, [Zenos UI](https://zenos-ui.pages.dev/getting-started/introduction/), Tailwind CSS v4, tw-animate-css, Oxfmt, and Oxlint.

- `templates/vite`: Vite + React.
- `templates/nextjs`: Next.js App Router.
- `templates/astro`: Astro with a hydrated React island.
- `templates/react-router`: React Router framework mode with server rendering.
- `templates/tanstack-start`: TanStack Start with file routes and server rendering.

## Run a starter

Generate a standalone application with the public CLI after its first npm release:

```sh
bunx @zentara-co/create-zenos-app@latest my-app
```

The CLI offers all five frameworks and asks whether to initialize Git and install
dependencies with Bun. See [the CLI README](packages/create-zenos-app/README.md)
for options and local development instructions.

To run a starter in this workspace:

Use Node.js 22.14 or newer and pnpm 10.12.4.

```sh
corepack enable
pnpm install
pnpm dev:vite
```

Choose another framework with `pnpm dev:nextjs`, `pnpm dev:astro`, `pnpm dev:react-router`, or `pnpm dev:tanstack-start`.

Default development ports are 5173 for Vite, 3000 for Next.js, 4321 for Astro, 5174 for React Router, and 3001 for TanStack Start.

## Package releases

Changesets manages public package versions, changelogs, and release tags. Run
`pnpm changeset` to record a package change, `pnpm version-packages` to prepare
versions and changelogs, and `pnpm release` to publish and create local tags.
After committing release changes, push the commit and tags with
`git push --follow-tags`. See [.changeset/README.md](.changeset/README.md) for the
release process. Private starter templates are excluded from releases.

## Workspace checks

```sh
pnpm lint
pnpm format:check
pnpm typecheck
pnpm build
```

`pnpm check` runs all four. `pnpm format` formats the workspace. To target one starter, use a filter, for example `pnpm --filter @zenos-starters/astro build`.

The lockfile records the tested dependency versions. Framework type generation runs as part of typechecking. TanStack's generated `routeTree.gen.ts` is managed by its route generator.

## Use one template independently

Copy any directory from `templates/` into a new project directory, then run `pnpm install` and `pnpm dev` there. Each template owns its dependencies, source, SVG assets, formatter config, lint config, and TypeScript config. None imports another workspace package.

## Landing page

Edit `src/components/starter-page.tsx` in your chosen template. It uses Zenos's polymorphic `Stack`, `Center`, `Container`, and `Box`, plus Zenos `Text`, `Link`, `IconButton`, and `ThemeToggleButton`. The resource actions are native anchor links rendered by Zenos, so they support keyboard activation, copying URLs, and opening new tabs.

Tailwind utilities customize the layout and sizing. Global CSS imports Tailwind, Zenos's Tailwind entrypoint, tw-animate-css, and the font stylesheet, defines the dark variant, and supplies pointer cursors.

Each starter's `src/fonts.css` loads the Latin variable fonts Montserrat, SUSE, Albert Sans, and Geist Mono in normal and italic styles from Fontsource 5.3.0 on jsDelivr, using `font-display: swap`. Zenos uses SUSE for headings, Albert Sans for body text, and Geist Mono for code. Tailwind utilities `font-montserrat`, `font-suse`, `font-albert`, `font-mono`, and `text-2xs` are available. The supplied `font-inter` token is also defined; Inter needs a separate font face if you choose to use it.

The top-right theme toggle uses Zenos's theme API, persists the choice under `localStorage.theme`, follows the system preference until a choice is saved, and respects reduced motion. An early document script applies the theme before the page paints. The interactive control mounts after hydration to keep server and client markup consistent.

Logo assets are local SVGs in each template's `public/` directory. See [ASSETS.md](ASSETS.md) for their sources.

## Browser verification

After building:

```sh
pnpm exec playwright install chromium
pnpm test:browser
```

The browser checks cover all five production builds at phone, tablet, and desktop sizes in both color schemes, including theme persistence, system preference changes, keyboard operation, image loading, horizontal overflow, and both resource destinations. External navigation is intercepted in these tests so they do not depend on the documentation site's availability.
