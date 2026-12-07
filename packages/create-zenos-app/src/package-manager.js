import { spawnSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";

const defaults = { npm: "10.9.2", pnpm: "10.12.4", yarn: "1.22.22", bun: "1.3.4" };
const versionPattern = /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/;

export function zenosInitCommand(packageManager, feature) {
  const args = ["@zentara-co/zenos-cli", "init", "--features", feature];
  switch (packageManager.name) {
    case "bun":
      return { command: "bunx", args };
    case "pnpm":
      return { command: "pnpm", args: ["dlx", ...args] };
    case "yarn":
      if (Number(packageManager.version.split(".")[0]) >= 2) {
        return { command: "yarn", args: ["dlx", ...args] };
      }
    default:
      return { command: "npx", args: ["--yes", ...args] };
  }
}

export function detectPackageManager(requested, env = process.env) {
  if (requested !== undefined && !Object.hasOwn(defaults, requested)) {
    throw new Error("Choose npm, pnpm, yarn, or bun with --package-manager.");
  }
  const agent = env.npm_config_user_agent?.match(/^(npm|pnpm|yarn|bun)\/([^\s]+)/);
  const name = requested ?? agent?.[1] ?? (process.versions.bun ? "bun" : "npm");
  let version = agent?.[1] === name && versionPattern.test(agent[2]) ? agent[2] : undefined;
  if (!version) {
    const result = spawnSync(name, ["--version"], {
      encoding: "utf8",
      env,
      timeout: 5000,
      shell: process.platform === "win32",
    });
    const installed = result.stdout?.trim();
    version = versionPattern.test(installed ?? "") ? installed : defaults[name];
  }
  return { name, version };
}

export async function configurePackageManager(directory, packageManager) {
  if (packageManager.name === "pnpm") {
    await writeFile(
      join(directory, "pnpm-workspace.yaml"),
      'packages:\n  - "apps/*"\n  - "packages/*"\n\nonlyBuiltDependencies:\n  - esbuild\n  - sharp\n  - "@tailwindcss/oxide"\n',
    );
  }
  if (packageManager.name === "yarn" && Number(packageManager.version.split(".")[0]) >= 2) {
    await writeFile(join(directory, ".yarnrc.yml"), "nodeLinker: node-modules\n");
  }
}
