import { cp, lstat, mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { configurePointer, configureRtl, createWorkspace } from "./project-options.js";
import { applyPresetStyles } from "./preset-stylesheet.generated.js";
import { configurePackageManager } from "./package-manager.js";

export const frameworks = [
  { value: "vite", label: "Vite + React" },
  { value: "nextjs", label: "Next.js" },
  { value: "astro", label: "Astro + React" },
  { value: "react-router", label: "React Router" },
  { value: "tanstack-start", label: "TanStack Start" },
];

export function validateName(name) {
  if (!name || name.length > 100 || !/^[a-z0-9][a-z0-9_-]*$/.test(name)) {
    return "Use 1–100 lowercase letters, numbers, hyphens, or underscores; start with a letter or number.";
  }
  if (/^(con|prn|aux|nul|com[0-9]|lpt[0-9]|node_modules)$/i.test(name)) {
    return "Choose a name that is not reserved by the operating system or package manager.";
  }
}

export async function checkDestination(destination) {
  try {
    const stat = await lstat(destination);
    if (!stat.isDirectory() || stat.isSymbolicLink() || (await readdir(destination)).length) {
      throw new Error(`Destination already exists and is not an empty directory: ${destination}`);
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

export async function createProject({
  name,
  template,
  cwd,
  templatesDirectory,
  preset,
  pointer = true,
  monorepo = false,
  rtl = false,
  packageManager = { name: "npm", version: "10.9.2" },
}) {
  const invalidName = validateName(name);
  if (invalidName) throw new Error(invalidName);
  if (!frameworks.some(({ value }) => value === template)) {
    throw new Error(`Unknown template: ${template}`);
  }
  const source = join(templatesDirectory, template);
  const entries = await readdir(source);
  const destination = resolve(cwd, name);
  await checkDestination(destination);
  const appDirectory = monorepo ? join(destination, "apps/web") : destination;
  await mkdir(appDirectory, { recursive: true });
  for (const entry of entries) {
    await cp(join(source, entry), join(appDirectory, entry), {
      recursive: true,
      force: false,
      errorOnExist: true,
    });
  }
  await rename(join(appDirectory, "gitignore"), join(appDirectory, ".gitignore"));
  const manifestPath = join(appDirectory, "package.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  manifest.name = monorepo ? `${name}-web` : name;
  if (!monorepo) manifest.packageManager = `${packageManager.name}@${packageManager.version}`;
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  if (!pointer) await configurePointer(appDirectory);
  if (rtl) await configureRtl(appDirectory, template);
  if (preset) {
    const stylesheet = join(appDirectory, "src/styles.css");
    const sourceCss = await readFile(stylesheet, "utf8");
    await writeFile(stylesheet, applyPresetStyles(sourceCss, preset));
  }
  const readmePath = join(appDirectory, "README.md");
  const readme = await readFile(readmePath, "utf8");
  await writeFile(
    readmePath,
    readme
      .replaceAll("pnpm ", `${packageManager.name} run `)
      .replaceAll(`${packageManager.name} run install`, `${packageManager.name} install`),
  );
  if (monorepo) await createWorkspace(destination, appDirectory, name, manifest, packageManager);
  if (monorepo || packageManager.name === "yarn")
    await configurePackageManager(destination, packageManager);
  return destination;
}
