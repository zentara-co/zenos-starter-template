import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const checkout = process.argv[2];
if (!checkout) throw new Error("Pass the path to a Zenos checkout.");
const cwd = resolve(checkout);
const scratch = await mkdtemp(join(tmpdir(), "zenos-preset-bundle-"));
const runPnpm = (args, directory) =>
  execFileSync(process.platform === "win32" ? "pnpm.cmd" : "pnpm", args, {
    cwd: directory,
    stdio: "inherit",
  });

try {
  runPnpm(
    [
      "--filter",
      "@zentara-co/zenos-cli",
      "exec",
      "tsup",
      join(cwd, "shared/zenos-theme/preset-stylesheet.ts"),
      "--format",
      "esm",
      "--target",
      "node20",
      "--no-config",
      "--out-dir",
      scratch,
    ],
    cwd,
  );
  const bundle = await readFile(join(scratch, "preset-stylesheet.js"), "utf8");
  const output = fileURLToPath(new URL("../src/preset-stylesheet.generated.js", import.meta.url));
  await writeFile(output, "// Generated from Zenos by scripts/sync-presets.mjs.\n" + bundle);
  runPnpm(["exec", "oxfmt", output], fileURLToPath(new URL("../", import.meta.url)));
} finally {
  await rm(scratch, { recursive: true, force: true });
}
