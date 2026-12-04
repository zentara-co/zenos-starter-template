import { chmod, cp, readFile, rm, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const packageDirectory = fileURLToPath(new URL("../", import.meta.url));
const root = fileURLToPath(new URL("../../../", import.meta.url));
const excluded = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  ".astro",
  ".react-router",
  ".output",
  ".tanstack",
  ".vercel",
  ".DS_Store",
  "bun.lock",
  "bun.lockb",
  "pnpm-lock.yaml",
  "package-lock.json",
  "yarn.lock",
  "next-env.d.ts",
  "routeTree.gen.ts",
  "test-results",
  "playwright-report",
]);

for (const name of ["dist", "templates"]) {
  await rm(join(packageDirectory, name), { recursive: true, force: true });
}
await cp(join(packageDirectory, "src"), join(packageDirectory, "dist"), { recursive: true });
await chmod(join(packageDirectory, "dist/index.js"), 0o755);
const { frameworks } = await import("../src/project.js");
for (const { value } of frameworks) {
  const target = join(packageDirectory, "templates", value);
  await cp(join(root, "templates", value), target, {
    recursive: true,
    filter: (source) => {
      const name = basename(source);
      return (
        !excluded.has(name) &&
        !name.endsWith(".tsbuildinfo") &&
        !(name.startsWith(".env") && name !== ".env.example")
      );
    },
  });
  await cp(join(root, ".gitignore"), join(target, "gitignore"));
  await cp(join(root, "ASSETS.md"), join(target, "ASSETS.md"));
  await cp(join(packageDirectory, "LICENSE"), join(target, "LICENSE"));
  const readme = await readFile(join(target, "README.md"), "utf8");
  await writeFile(
    join(target, "README.md"),
    readme.replaceAll("pnpm ", "bun run ").replaceAll("bun run install", "bun install"),
  );
}
console.log(`Built CLI and ${frameworks.length} templates.`);
