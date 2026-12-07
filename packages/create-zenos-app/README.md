<img src="https://raw.githubusercontent.com/zentara-co/zenos-starter-template/main/templates/vite/public/zenos.svg" alt="Zenos" width="88" />

# Create Zenos App

Create a React 19 and TypeScript application with [Zenos UI](https://zenos-ui.pages.dev), Tailwind CSS v4, Oxfmt, and Oxlint. Choose Vite, Next.js, Astro, React Router, or TanStack Start. Each generated application owns its source and dependencies and runs independently of the template repository.

`@zentara-co/create-zenos-app` is a public npm package. Run its executable with npm without installing it in your application:

```sh
npx @zentara-co/create-zenos-app@latest my-app
cd my-app
npm run dev
```

[GitHub](https://github.com/zentara-co/zenos-starter-template) · [Zenos documentation](https://zenos-ui.pages.dev/getting-started/introduction/) · [Report an issue](https://github.com/zentara-co/zenos-starter-template/issues)

The CLI runs on Node.js and detects the package manager used to launch it:

```sh
npx @zentara-co/create-zenos-app@latest my-app
pnpm dlx @zentara-co/create-zenos-app@latest my-app
yarn dlx @zentara-co/create-zenos-app@latest my-app
bunx @zentara-co/create-zenos-app@latest my-app
```

Yarn Classic users can use `yarn create @zentara-co/zenos-app my-app`. Installation and generated README commands use the detected package manager. Use `--package-manager npm|pnpm|yarn|bun` to override it. Direct Node.js invocation defaults to npm. The examples below use npm.

## Requirements

- npm, pnpm, Yarn, or Bun to install dependencies. Bun is optional.
- Node.js 22.14 or newer to run the CLI and framework tools.
- Git if you choose to initialize a repository.

Installation from the public npm registry does not require a login, token, or repository access.

## Interactive setup

Omit the project name to enter it at the prompt:

```sh
npx @zentara-co/create-zenos-app@latest
```

The CLI asks for a name, then offers five frameworks. Vite is selected initially. Supplying `my-app` in the command skips the name prompt.

Use the arrow keys and Enter for the Yes/No choices. The pointer cursor, Git, and dependency installation default to Yes. Monorepo and RTL default to No. Paste a Playground preset code into the optional text field or press Enter to skip it.

The “Install the zenos agent skill?” choice defaults to No. Choose Yes to run both `zenos-cli init --features agents` and `zenos-cli init --features skills` in the generated project root, including for monorepos. These commands use the same package manager as the dependency installation prompt: `bunx` for Bun, `pnpm dlx` for pnpm, `yarn dlx` for Yarn 2+, and `npx --yes` for npm or Yarn Classic. Agent setup can run even when you skip dependency installation.

Explicit flags such as `--rtl` or `--no-preset` skip their prompts. Press Ctrl+C during setup to cancel before the CLI writes project files.

The project is created inside your current directory. Names must contain 1–100 lowercase letters, numbers, hyphens, or underscores, beginning with a letter or number. Reserved names such as `node_modules` are rejected. Names are directory names, not paths: `.` and `../my-app` are not supported.

Existing empty directories can be used. Nonempty directories and symlink destinations are rejected.

## Choose a framework

- `vite`: Vite + React for a client-rendered application, on port **5173**.
- `nextjs`: Next.js App Router, on port **3000**.
- `astro`: Astro with a hydrated React island, on port **4321**.
- `react-router`: React Router framework mode with server rendering, on port **5174**.
- `tanstack-start`: TanStack Start with file routes and server rendering, on port **3001**.

Pass the template name to skip framework selection:

```sh
npx @zentara-co/create-zenos-app@latest my-app --template nextjs
```

Templates are bundled with each CLI version. Existing projects keep the files they were generated with; updating the CLI does not update an application's source or dependencies.

## Command reference

```text
npx @zentara-co/create-zenos-app@latest [project-name] [options]

--template <name>  vite, nextjs, astro, react-router, tanstack-start
--preset <code>    Apply a Zenos Playground theme preset
--no-preset        Skip the preset prompt
--git              Initialize Git without prompting
--no-git           Skip Git initialization
--package-manager <name>  npm, pnpm, yarn, bun (detected from the caller)
--install          Install dependencies without prompting
--no-install       Skip dependency installation
--agent-skill      Install Zenos agent instructions and skills
--no-agent-skill   Skip Zenos agent instructions and skills
--pointer          Use a pointer cursor on enabled buttons (default)
--no-pointer       Use the browser's default button cursor
--monorepo         Create a Turborepo with the app in apps/web
--no-monorepo      Create a standalone app
--rtl              Configure right-to-left layout
--no-rtl           Use left-to-right layout
--help, -h         Show help
--version, -v      Show the installed CLI version
```

Scripts can provide the project name, template, Git choice, and installation choice. When standard input is noninteractive, the other choices use their defaults:

```sh
npx @zentara-co/create-zenos-app@latest my-app --template vite --git --install
```

To copy a starter without initializing Git or installing dependencies:

```sh
npx @zentara-co/create-zenos-app@latest my-app --template astro --no-git --no-install
```

To skip all prompts in an interactive terminal, also pass the agent skill, pointer, monorepo, RTL, and preset options. The CLI rejects conflicting options such as `--rtl --no-rtl`. Agent setup defaults to No in noninteractive runs; pass `--agent-skill` to enable it.

## Configure the starter

```sh
npx @zentara-co/create-zenos-app@latest my-app --template vite --preset z1100000 --monorepo --rtl --no-pointer
```

Copy a preset code from [Zenos Playground](https://zenos-ui.pages.dev/playground/) and pass it to `--preset`. The starter writes the preset's light and dark colors, fonts, and radius to the app stylesheet during generation, including when you pass `--no-install`.

The starter uses a pointer cursor on enabled buttons by default. Use `--no-pointer` for the browser's default button cursor. Links still use the pointer cursor.

`--monorepo` puts the app in `apps/web` and configures Turborepo with workspaces for the selected package manager for apps and shared packages. Run `npm install`, `npm run dev`, and `npm run build` from the workspace root. Turbo runs workspace tasks, caches framework build outputs, and builds dependencies first. Development servers, type checks, and formatting run without caching. Edit `turbo.json` to configure tasks; `.turbo/` is ignored by Git. The app stylesheet is `apps/web/src/styles.css`.

`--rtl` sets `dir="rtl"` on the document and configures the Zenos direction provider for React components. Update the document's language and the starter copy for your audience.

## What the CLI creates

Each starter includes:

- React 19, TypeScript, and framework configuration.
- Zenos UI, Tailwind CSS v4, and `tw-animate-css`.
- A starter page at `src/components/starter-page.tsx`.
- A theme toggle with system preference support and persistence.
- A font stylesheet for Montserrat, SUSE, Albert Sans, and Geist Mono.
- Local SVG assets and an `ASSETS.md` attribution file.
- Oxfmt, Oxlint, `.gitignore`, and an MIT license.
- A README with commands for the selected package manager for that framework.

The project name is written into `package.json`. If enabled, Git initialization creates a repository with a `main` branch, without a commit or remote. Installation runs the selected package manager’s `install` command in the generated directory.

Dependency directories, build output, framework-generated files, and source `.env` files are excluded from the template snapshot. An `.env.example` file is retained when present.

## Develop your application

If you skipped dependency installation:

```sh
cd my-app
npm install
```

Start development:

```sh
npm run dev
```

All starters also provide:

```sh
npm run build
npm run typecheck
npm run lint
npm run format
npm run format:check
```

After building, use `npm run start` for Next.js and React Router. Use `npm run preview` for Vite, Astro, and TanStack Start.

### Components and styling

Replace `src/components/starter-page.tsx` with your application content. Zenos layout primitives and components are imported from `@zentara-co/zenos-ui`.

`src/styles.css` imports Tailwind, Zenos's Tailwind entrypoint, `tw-animate-css`, and `src/fonts.css`. Add application overrides below those imports. The font stylesheet loads Latin variable fonts from jsDelivr with `font-display: swap`; you can replace these with self-hosted fonts.

The theme toggle follows the system preference until a user chooses a theme, then stores it under `localStorage.theme`. The document bootstrap script uses the same key to apply the theme before first paint. Local brand and theme SVGs live in `public/`.

For component setup and styling, see the [installation guide](https://zenos-ui.pages.dev/getting-started/installation/) and [quick start](https://zenos-ui.pages.dev/getting-started/quick-start/).

## Troubleshooting

### Git or dependency installation failed

The CLI keeps the generated project, prints a retry command, and returns a nonzero exit status. Retry the failed operation from inside the project:

```sh
cd my-app
git init
npm install
```

Only retry the operation that failed. Confirm Git or the selected package manager is on your PATH and that your dependency registry is reachable.

### The destination already exists

Choose a new project name or an existing empty directory. The CLI does not merge templates into an existing application.

### A noninteractive run asks for more choices

Supply the name, `--template`, either `--git` or `--no-git`, and either `--install` or `--no-install`. See the complete command above.

### npm serves a placeholder version

A `0.0.0-stage` version is a temporary placeholder created by npm staged publishing. A maintainer must approve the real release before it becomes publicly available. The package's `latest` tag must point to the intended published version. See [npm staged publishing](https://docs.npmjs.com/staged-publishing/).

## Contributing

The CLI source and five template sources live in the [starter repository](https://github.com/zentara-co/zenos-starter-template). For local development, clone the repository, enable pnpm 10.12.4, and run:

```sh
pnpm install
pnpm --filter @zentara-co/create-zenos-app build
pnpm --filter @zentara-co/create-zenos-app test
node packages/create-zenos-app/dist/index.js --help
```

The package build refreshes `dist/` and bundled templates from the repository sources. Both `prepack` and `prepublishOnly` rebuild before distribution. The source repository uses Changesets for versions and changelogs; changes to bundled templates also require a CLI release.

When the Playground preset catalog changes, regenerate the bundled preset CSS logic with `node packages/create-zenos-app/scripts/sync-presets.mjs /path/to/zenos` from the starter repository. Both checkouts need their development dependencies installed.

See the [repository README](https://github.com/zentara-co/zenos-starter-template#readme) for workspace commands, browser verification, and the release process.

## License

MIT. See [LICENSE](https://github.com/zentara-co/zenos-starter-template/blob/main/packages/create-zenos-app/LICENSE). Third-party brand marks remain the property of their owners; asset sources are listed in each generated application's `ASSETS.md`.
