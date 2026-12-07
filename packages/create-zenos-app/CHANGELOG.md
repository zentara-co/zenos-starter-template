# @zentara-co/create-zenos-app

## 0.2.3

### Patch Changes

- Add an optional agent skill setup prompt that installs Zenos agent instructions and skills using the detected package manager. Support --agent-skill and --no-agent-skill for scripted setup.

## 0.2.2

### Patch Changes

- Run the CLI on Node.js and detect npm, pnpm, Yarn, or Bun from the launcher. Use the selected package manager for installation, generated commands, and Turborepo workspace configuration. Add a `--package-manager` override and remove the Bun engine requirement.
- Generate Turborepo task configuration and a Turbo dependency for generated monorepos. Run workspace scripts through Turbo, cache framework build outputs, and keep development servers and formatting uncached.

## 0.2.1

### Patch Changes

- Update all five starter templates to Zenos UI 0.2.8.

## 0.2.0

### Minor Changes

- Add `--pointer` and `--no-pointer` for the button cursor, `--monorepo` for a Bun workspace, and `--rtl` to configure right-to-left layout in all five starter templates. The `--preset <code>` option applies a Zenos Playground theme while scaffolding the app. Interactive setup offers radio choices for pointer, monorepo, and RTL and an optional text field for the preset code.

  Update all five templates to Zenos UI 0.2.7 and bundle the Tryhards preset with its dark-mode button colors. The starter page action buttons now inherit the selected preset radius.

## 0.1.1

### Patch Changes

- Expand the package README with framework choices, CLI options, generated project commands, customization, and troubleshooting.
