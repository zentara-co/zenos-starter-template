<img src="./templates/vite/public/zenos.svg" alt="Zenos" width="88" />

# Zenos starter templates

Create a React 19 and TypeScript application with [Zenos UI](https://zenos-ui.pages.dev), Tailwind CSS v4, Oxfmt, and Oxlint. Choose Vite, Next.js, Astro, React Router, or TanStack Start. Each starter owns its dependencies and configuration and runs independently of this repository.

The public npm package [`@zentara-co/create-zenos-app`](https://www.npmjs.com/package/@zentara-co/create-zenos-app) provides the `create-zenos-app` executable. Run it with npm:

```sh
npx @zentara-co/create-zenos-app@latest my-app
cd my-app
npm run dev
```

[Zenos documentation](https://zenos-ui.pages.dev/getting-started/introduction/) · [CLI package README](packages/create-zenos-app/README.md) · [Report an issue](https://github.com/zentara-co/zenos-starter-template/issues)

The CLI runs on Node.js and detects the package manager used to launch it:

```sh
npx @zentara-co/create-zenos-app@latest my-app
pnpm dlx @zentara-co/create-zenos-app@latest my-app
yarn dlx @zentara-co/create-zenos-app@latest my-app
bunx @zentara-co/create-zenos-app@latest my-app
```

Yarn Classic users can use `yarn create @zentara-co/zenos-app my-app`. Installation and generated README commands use the detected package manager. Use `--package-manager npm|pnpm|yarn|bun` to override it. Direct Node.js invocation defaults to npm. The examples below use npm.

## Requirements

- npm, pnpm, Yarn, or Bun to install generated project dependencies. Bun is optional.
- Node.js 22.14 or newer to run the CLI and framework tools.
- Git if you choose to initialize a repository.
- pnpm 10.12.4 for contributing to this workspace.

Using the public CLI does not require npm login or access to this repository. Publishing a release requires an npm account with publishing access to `@zentara-co`.

## Create an application

Run without a name to choose one interactively:

```sh
npx @zentara-co/create-zenos-app@latest
```

The CLI asks for:

1. A project name, skipped when supplied in the command.
2. A framework, with Vite selected initially.
3. Whether to initialize a new Git repository, with Yes selected initially.
4. Whether to install dependencies with the detected package manager, with Yes selected initially.

Use the arrow keys and Enter to select an option. Press Ctrl+C during the prompts to cancel before project files are written.

The CLI creates a directory inside your current directory and sets its `package.json` name. Names must be 1–100 lowercase letters, numbers, hyphens, or underscores and start with a letter or number. Reserved names such as `node_modules` are rejected. Use a new name or an existing empty directory; nonempty directories and symlink destinations are rejected. Paths such as `.` and `../my-app` are not supported as project names.

Git initialization creates a `main` branch without an initial commit or remote. When installation is skipped, run `npm install` inside the generated project before starting development.

## Frameworks

Each template includes a Zenos starter page, a theme toggle, local SVG assets, and formatter, lint, and TypeScript configuration.

- `vite`: Vite + React for a client-rendered application. Development port: **5173**.
- `nextjs`: Next.js App Router. Development port: **3000**.
- `astro`: Astro with a hydrated React island. Development port: **4321**.
- `react-router`: React Router framework mode with server rendering. Development port: **5174**.
- `tanstack-start`: TanStack Start with file routes and server rendering. Development port: **3001**.

Choose a framework directly:

```sh
npx @zentara-co/create-zenos-app@latest my-app --template nextjs
```

The template files are bundled with each CLI release. Generating a project copies that release's snapshot; later CLI updates do not rewrite an existing application.

## CLI options

```text
npx @zentara-co/create-zenos-app@latest [project-name] [options]

--template <name>  vite, nextjs, astro, react-router, tanstack-start
--git              Initialize Git without prompting
--no-git           Skip Git initialization
--package-manager <name>  npm, pnpm, yarn, bun (detected from the caller)
--install          Install dependencies without prompting
--no-install       Skip dependency installation
--help, -h         Show help
--version, -v      Show the installed CLI version
```

For a run without prompts, supply the name, template, Git choice, and installation choice:

```sh
npx @zentara-co/create-zenos-app@latest my-app --template vite --git --install
```

To create files without Git or dependency installation:

```sh
npx @zentara-co/create-zenos-app@latest my-app --template astro --no-git --no-install
```

Omitted choices prompt in an interactive terminal. In a noninteractive environment, every choice is required. Conflicting options such as `--git --no-git` are rejected.

Use `--monorepo` to generate a Turborepo with workspaces for the selected package manager and the app in `apps/web`. Root commands run through Turbo; build outputs are cached and dependency builds run first. Configure tasks in `turbo.json` and add shared packages under `packages/`.

## Work in a generated project

All five starters provide these commands:

```sh
npm run dev
npm run build
npm run typecheck
npm run lint
npm run format
npm run format:check
```

Next.js and React Router provide `npm run start` to serve a production build. Vite, Astro, and TanStack Start provide `npm run preview`. Run `npm run build` first. Framework type generation runs as part of typechecking where needed; TanStack's route generator manages `routeTree.gen.ts`.

Generated projects include `.gitignore`, `.oxfmtrc.json`, `.oxlintrc.json`, a README with commands for the selected package manager, an MIT license, and asset attribution. Dependencies, build output, and framework-generated files are excluded from the packaged templates. Source `.env` files are excluded except for `.env.example`.

## Customize the starter

### Page and components

Edit `src/components/starter-page.tsx`. It uses Zenos layout primitives such as `Stack`, `Center`, `Container`, and `Box`, alongside `Text`, `Link`, `IconButton`, and `ThemeToggleButton`.

The application owns its routes, data, authentication, forms, and product behavior. Use the [Zenos installation guide](https://zenos-ui.pages.dev/getting-started/installation/) and [quick start](https://zenos-ui.pages.dev/getting-started/quick-start/) when adding components.

### Styles and fonts

`src/styles.css` imports Tailwind, Zenos's Tailwind entrypoint, `tw-animate-css`, and the font stylesheet. Keep application overrides below the imports.

`src/fonts.css` loads Latin variable fonts from Fontsource 5.3.0 on jsDelivr with `font-display: swap`: Montserrat, SUSE, Albert Sans, and Geist Mono, in normal and italic styles. Zenos uses SUSE for headings, Albert Sans for body text, and Geist Mono for code. Tailwind utilities include `font-montserrat`, `font-suse`, `font-albert`, `font-mono`, and `text-2xs`. The `font-inter` token is defined, but using it requires loading an Inter font face.

### Color theme and assets

The theme toggle follows the system preference until a choice is saved under `localStorage.theme`. An early document script applies the theme before the page paints. The toggle mounts after hydration in server-rendered applications and respects reduced motion.

Local SVGs live in `public/`. See [ASSETS.md](ASSETS.md) for sources and ownership. Brand marks retain their original ownership even though the surrounding starter code is MIT licensed.

## Repository development

This repository uses a pnpm workspace. The CLI lives in `packages/create-zenos-app`; framework sources live in `templates/`.

```text
packages/create-zenos-app/
  src/                 CLI and project creation logic
  scripts/build.mjs    Copies the CLI and bundles template snapshots
  test/                CLI integration tests
  README.md            README included in the npm package
templates/
  vite/
  nextjs/
  astro/
  react-router/
  tanstack-start/
.changeset/            Release configuration and pending changes
```

Enable the pinned package manager and install workspace dependencies:

```sh
corepack enable
pnpm install
pnpm dev:vite
```

Other starters use `pnpm dev:nextjs`, `pnpm dev:astro`, `pnpm dev:react-router`, or `pnpm dev:tanstack-start`. To target a single starter, use its workspace name:

```sh
pnpm --filter @zenos-starters/astro build
```

You can also copy a directory from `templates/` and run `npm install` and `npm run dev` there. The CLI additionally sets the project name and includes the Git ignore file, license, asset attribution, and package-manager-specific README instructions.

### Build and test the CLI

```sh
pnpm --filter @zentara-co/create-zenos-app build
pnpm --filter @zentara-co/create-zenos-app test
node packages/create-zenos-app/dist/index.js --help
```

To exercise local project creation, run the built executable from a temporary or separate directory. Its destination is relative to your current working directory.

The build regenerates `dist/` and bundled `templates/` inside the CLI package. Those directories are ignored by Git. Change the original templates under the repository's root `templates/` directory. Both `prepack` and `prepublishOnly` rebuild before distribution.

### Workspace checks

```sh
pnpm lint
pnpm format:check
pnpm typecheck
pnpm build
```

`pnpm check` runs all four. `pnpm format` formats the workspace. The pnpm lockfile records workspace dependency resolutions; The selected package manager creates its lockfile when installing a generated application.

### Browser verification

After building the starters:

```sh
pnpm exec playwright install chromium
pnpm test:browser
```

The browser suite covers the five production builds at phone, tablet, and desktop sizes in light and dark modes. It checks theme persistence, system preference changes, keyboard operation, image loading, horizontal overflow, and resource links. External navigation is intercepted so these tests do not depend on the documentation site being available.

## Releases

Changesets manages the public CLI's versions and changelog. The root workspace and starter packages are private and excluded from versioning and tagging. A change to a bundled starter also needs a CLI changeset so it reaches users in a new release.

1. Make the CLI or template change and run `pnpm changeset`. Select `@zentara-co/create-zenos-app`, choose the bump, and write a summary.
2. Commit the implementation and changeset together.
3. Run `pnpm version-packages`, then `pnpm install` to refresh the lockfile.
4. Build and test the CLI and run the relevant starter checks. Review and commit the version, changelog, and lockfile changes.
5. Authenticate with npm, then run `pnpm release` from the repository root. It publishes unreleased versions publicly and creates local Git tags after publishing.
6. Push the release commit and tags with `git push --follow-tags`.

If you use npm staged publishing, review and approve the staged version before expecting it to run from the public registry. Verify the public version and `latest` tag after release. See [.changeset/README.md](.changeset/README.md) for the release workflow and [npm's staged publishing guide](https://docs.npmjs.com/staged-publishing/) for approvals. This repository currently uses manual release commands.

The root README is displayed on GitHub. The CLI package README is included in the npm tarball; updates to that README appear on npm with a new package release.

## Troubleshooting

### Package unavailable or placeholder version

Check which version npm serves:

```sh
npm view @zentara-co/create-zenos-app dist-tags --json
```

A `0.0.0-stage` version is npm's placeholder for a staged first release. A maintainer must approve the staged release. If the real version is published but `latest` still points elsewhere, a maintainer can update the tag. Package consumers do not need publishing credentials.

### Git or installation failed

The CLI preserves the generated files, prints a retry command, and exits with a nonzero status. Enter the project directory and retry the failed operation:

```sh
cd my-app
git init
npm install
```

Only run the operation you need to retry. Check that the required executable is installed and that your registry is reachable.

### Destination already exists

Choose another project name or an empty directory. The CLI does not merge generated files into an existing application.

## License

MIT. See [LICENSE](LICENSE). Third-party brand marks remain the property of their owners; see [ASSETS.md](ASSETS.md).
