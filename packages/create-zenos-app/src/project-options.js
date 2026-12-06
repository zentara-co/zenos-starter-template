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

export async function createWorkspace(destination, appDirectory, name, appManifest) {
  const scripts = Object.fromEntries(
    Object.keys(appManifest.scripts).map((script) => [script, `bun run --cwd apps/web ${script}`]),
  );
  const manifest = {
    name,
    private: true,
    workspaces: ["apps/*", "packages/*"],
    scripts,
    engines: appManifest.engines,
  };
  await writeFile(join(destination, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  for (const file of [".gitignore", "LICENSE"]) {
    await rename(join(appDirectory, file), join(destination, file));
  }
  await writeFile(
    join(destination, "README.md"),
    `# ${name}

This Bun workspace contains the Zenos starter app in [apps/web](apps/web/README.md).

\`\`\`sh
bun install
bun run dev
\`\`\`

Run \`bun run build\` or \`bun run typecheck\` from the workspace root to check the app. Put shared packages under \`packages/\` and add application styles in \`apps/web/src/styles.css\`.
`,
  );
}
