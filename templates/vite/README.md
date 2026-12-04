# Zenos + Vite + React

A client-rendered React application built with Vite.

Requires Node.js 22.14 or newer.

```sh
pnpm install
pnpm dev
```

Build and run the production preview:

```sh
pnpm build
pnpm preview
```

Run `pnpm typecheck`, `pnpm lint`, and `pnpm format:check` to check your changes. Use `pnpm format` to format them.

Edit `src/components/starter-page.tsx` to replace the starter page. Layout, text, links, and theme controls use `@zentara-co/zenos-ui`. Tailwind v4 and `tw-animate-css` are configured in `src/styles.css`.

The theme control follows your system preference until you select a theme, then saves it in `localStorage.theme`. Logo SVGs live in `public/`: the Zenos mark comes from its documentation site, and the color Vite mark is the user-supplied SVG Repo asset. Both retain their original colors in light and dark mode. Brand marks remain the property of their respective owners.

This template can be copied out of the monorepo and used independently.
