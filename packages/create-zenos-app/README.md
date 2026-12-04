# Create Zenos App

Create an independent TypeScript starter with Zenos UI, Tailwind CSS, Oxfmt,
and Oxlint. Choose Vite, Next.js, Astro, React Router, or TanStack Start.

Requires Bun 1.2 or newer and Node.js 22.14 or newer for framework tools.
Git is optional.

```sh
bunx @zentara-co/create-zenos-app@latest
bunx @zentara-co/create-zenos-app@latest my-app
```

The CLI asks for a project name if omitted, then asks you to select a framework.
The Git initialization and Bun dependency installation prompts each offer
Yes and No, with Yes selected by default. Use arrow keys and Enter to choose.
Press Ctrl+C to cancel before any project files are written.

Project names use lowercase letters, numbers, hyphens, or underscores, starting
with a letter or number. Existing nonempty directories are never overwritten.

For a run without prompts, provide all choices:

```sh
bunx @zentara-co/create-zenos-app@latest my-app --template vite --git --install
```

Use `--no-git` or `--no-install` to skip either operation. Available templates:
`vite`, `nextjs`, `astro`, `react-router`, and `tanstack-start`.
Use `--help` for usage or `--version` for the installed CLI version.

After creation:

```sh
cd my-app
bun run dev
```

If you skipped installation, run `bun install` first. Git initialization creates
a repository with a `main` branch; it does not create a commit or configure a remote.
If Git or installation fails, the project is kept and the CLI prints a retry command.

Templates are bundled with the package, so each release includes its own snapshot.
Generated projects do not depend on the template repository.

## Package development

From the repository root:

```sh
pnpm install
pnpm --filter @zentara-co/create-zenos-app build
pnpm --filter @zentara-co/create-zenos-app test
bun packages/create-zenos-app/dist/index.js --help
```

The build copies the CLI and packages the five repository templates, excluding
dependencies, build output, generated framework files, and environment secrets.
It also includes formatter and lint configuration, a Git ignore file, license,
asset attribution, and README instructions for Bun. Both `prepack` and
`prepublishOnly` rebuild the package before distribution.

Use the repository's Changesets workflow for subsequent versions. Publishing is
public under `@zentara-co`; it requires npm publishing access to that organization.

## License

MIT. Third-party brand marks remain the property of their owners; see each
template's ASSETS.md.
