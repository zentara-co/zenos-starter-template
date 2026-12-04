# Changesets

Run `pnpm changeset` when a publishable package changes. Choose the package,
select a patch, minor, or major bump, and describe the change for its changelog.
Commit the generated Markdown file with the implementation.

When preparing a release:

1. Run `pnpm version-packages` to consume pending changesets, update package
   versions, and generate package changelogs.
2. Run the package's checks and build, then commit the version and changelog changes.
3. Run `pnpm release` with npm publishing credentials. This publishes unreleased
   package versions publicly and creates local Git tags after publishing.
4. Push the release commit and tags with `git push --follow-tags`.

The repository root and starter templates are private and are excluded from
versioning and tagging. The public `@zentara-co/create-zenos-app` package lives
in `packages/create-zenos-app` and sets `publishConfig.access` to `public`.

The initial package version is `0.1.0`; it can be published without a changeset.
For subsequent updates, record a changeset before running `pnpm version-packages`.
Release commands are manual; this setup does not add a publishing workflow.
