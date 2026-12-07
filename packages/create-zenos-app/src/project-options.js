import { readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

const rtlTemplates = {
  vite: { document: "index.html", entry: "src/main.tsx", content: "    <StarterPage />" },
  nextjs: { document: "src/app/layout.tsx", content: "      <body>{children}</body>" },
  astro: { document: "src/pages/index.astro" },
  "react-router": { document: "app/root.tsx", content: "        {children}" },
  "tanstack-start": { document: "src/routes/__root.tsx", content: "        <Outlet />" },
};

async function editFile(directory, file, update) {
  const path = join(directory, file);
  const original = await readFile(path, "utf8");
  const updated = update(original);
  if (original === updated) throw new Error(`Could not configure ${file} for this template.`);
  await writeFile(path, updated);
}

export async function configurePointer(directory) {
  await editFile(
    directory,
    "src/styles.css",
    (source) =>
      source.replace("  a[href],\n  button:enabled {", "  a[href] {") +
      "\nbutton:enabled {\n  cursor: auto;\n}\n",
  );
}

export async function configureRtl(directory, template) {
  const { document, entry = document, content } = rtlTemplates[template];
  await editFile(directory, document, (source) =>
    source.replace('<html lang="en"', '<html lang="en" dir="rtl"'),
  );
  if (template === "astro") {
    // Astro hydrates StarterPage as its React root.
    await editFile(directory, "src/components/starter-page.tsx", (source) =>
      source.replace("  Container,\n", "  Container,\n  DirectionProvider,\n").replace(
        "export function StarterPage() {",
        `export function StarterPage() {
  return (
    <DirectionProvider direction="rtl">
      <StarterContent />
    </DirectionProvider>
  );
}

function StarterContent() {`,
      ),
    );
    return;
  }

  const indent = content.match(/^\s*/)[0];
  const wrapped =
    template === "nextjs"
      ? `      <body>
        <DirectionProvider direction="rtl">{children}</DirectionProvider>
      </body>`
      : `${indent}<DirectionProvider direction="rtl">
${indent}  ${content.trim()}
${indent}</DirectionProvider>`;
  await editFile(directory, entry, (source) =>
    source.includes(content)
      ? 'import { DirectionProvider } from "@zentara-co/zenos-ui";\n' +
        source.replace(content, wrapped)
      : source,
  );
}

export async function createWorkspace(
  destination,
  appDirectory,
  name,
  appManifest,
  packageManager,
) {
  const manager = packageManager.name;
  const scripts = Object.fromEntries(
    Object.keys(appManifest.scripts).map((script) => [script, `turbo run ${script}`]),
  );
  const tasks = {
    build: {
      dependsOn: ["^build"],
      outputs: ["dist/**", "build/**", ".next/**", "!.next/cache/**", ".output/**"],
    },
    dev: { cache: false, persistent: true },
    typecheck: { dependsOn: ["^build"], cache: false },
    lint: {},
    format: { cache: false },
    "format:check": {},
  };
  for (const script of ["start", "preview"]) {
    if (script in scripts) tasks[script] = { dependsOn: ["build"], cache: false, persistent: true };
  }
  const manifest = {
    name,
    private: true,
    packageManager: `${manager}@${packageManager.version}`,
    workspaces: ["apps/*", "packages/*"],
    scripts,
    devDependencies: { turbo: "^2.11.14" },
    engines: appManifest.engines,
  };
  await writeFile(join(destination, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  await writeFile(
    join(destination, "turbo.json"),
    `${JSON.stringify({ $schema: "https://turbo.build/schema.json", globalDependencies: [".env*", "apps/*/.env*", "packages/*/.env*"], tasks }, null, 2)}\n`,
  );
  for (const file of [".gitignore", "LICENSE"]) {
    await rename(join(appDirectory, file), join(destination, file));
  }
  const ignorePath = join(destination, ".gitignore");
  await writeFile(ignorePath, `${await readFile(ignorePath, "utf8")}\n.turbo/\n`);
  await writeFile(
    join(destination, "README.md"),
    `# ${name}

This Turborepo uses ${manager} workspaces and contains the Zenos starter app in [apps/web](apps/web/README.md).

\`\`\`sh
${manager} install
${manager} run dev
\`\`\`

Run \`${manager} run build\`, \`${manager} run typecheck\`, or \`${manager} run lint\` from the workspace root. Turbo runs tasks across workspace packages and caches build outputs. Development servers and formatting run without caching.

Put shared packages under \`packages/\` and add application styles in \`apps/web/src/styles.css\`. Configure task dependencies and outputs in [turbo.json](turbo.json). To run a task for the web app only, use \`${manager} run build ${manager === "npm" ? "-- " : ""}--filter=${appManifest.name}\`.
`,
  );
}
