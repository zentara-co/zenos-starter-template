import { cp, lstat, mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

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

export async function createProject({ name, template, cwd, templatesDirectory }) {
  const invalidName = validateName(name);
  if (invalidName) throw new Error(invalidName);
  if (!frameworks.some(({ value }) => value === template)) {
    throw new Error(`Unknown template: ${template}`);
  }
  const source = join(templatesDirectory, template);
  await readdir(source);
  const destination = resolve(cwd, name);
  await checkDestination(destination);
  await mkdir(destination, { recursive: true });
  await cp(source, destination, { recursive: true, force: false, errorOnExist: true });
  await rename(join(destination, "gitignore"), join(destination, ".gitignore"));
  const manifestPath = join(destination, "package.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  manifest.name = name;
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
  return destination;
}
