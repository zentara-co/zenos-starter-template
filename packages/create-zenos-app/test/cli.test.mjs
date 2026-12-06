import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmod, mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";
import { frameworks } from "../src/project.js";

const directory = await mkdtemp(join(tmpdir(), "create-zenos-app-test-"));
const cli = fileURLToPath(new URL("../dist/index.js", import.meta.url));
after(() => rm(directory, { recursive: true, force: true }));

function run(args, env = process.env) {
  return spawnSync(process.execPath, [cli, ...args], { cwd: directory, encoding: "utf8", env });
}

test("help and version work without a terminal", async () => {
  assert.equal(run(["--help"]).status, 0);
  const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(run(["--version"]).stdout.trim(), manifest.version);
});

for (const { value } of frameworks) {
  test(`creates a standalone ${value} project`, async () => {
    const result = run([value, "--template", value, "--no-git", "--no-install"]);
    assert.equal(result.status, 0, result.stderr + result.stdout);
    const target = join(directory, value);
    assert.equal(JSON.parse(await readFile(join(target, "package.json"), "utf8")).name, value);
    const files = await readdir(target);
    assert.ok(files.includes(".gitignore"));
    assert.ok(files.includes(".oxfmtrc.json"));
    assert.ok(files.includes(".oxlintrc.json"));
    assert.ok(files.includes("LICENSE"));
    assert.ok(files.includes("ASSETS.md"));
    assert.ok(!files.includes("gitignore"));
    assert.ok(!files.includes(".git"));
    assert.ok(!files.includes("node_modules"));
    assert.ok(!files.some((name) => name.endsWith(".tsbuildinfo")));
    assert.ok(!(await readFile(join(target, "README.md"), "utf8")).includes("pnpm "));
  });
}

test("rejects invalid choices and incomplete noninteractive invocations", () => {
  for (const args of [
    [],
    ["../escape"],
    ["app", "--template", "unknown"],
    ["app", "--git", "--no-git"],
    ["app", "--pointer", "--no-pointer"],
    ["app", "--monorepo", "--no-monorepo"],
    ["app", "--rtl", "--no-rtl"],
    ["app", "--preset", "z1100000", "--no-preset"],
    ["app", "other"],
    ["CON", "--template", "vite", "--no-git", "--no-install"],
  ]) {
    assert.notEqual(run(args).status, 0);
  }
});

test("preserves existing files and rejects symlink destinations", async () => {
  const target = join(directory, "existing");
  await mkdir(target);
  await writeFile(join(target, "keep.txt"), "keep me");
  assert.notEqual(run(["existing", "--template", "vite", "--no-git", "--no-install"]).status, 0);
  assert.equal(await readFile(join(target, "keep.txt"), "utf8"), "keep me");
  await symlink(target, join(directory, "linked"), "dir");
  assert.notEqual(run(["linked", "--template", "vite", "--no-git", "--no-install"]).status, 0);
});

test("initializes Git with a main branch", async () => {
  const result = run(["with-git", "--template", "vite", "--git", "--no-install"]);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.equal(
    spawnSync("git", ["symbolic-ref", "--short", "HEAD"], {
      cwd: join(directory, "with-git"),
      encoding: "utf8",
    }).stdout.trim(),
    "main",
  );
});

test("uses existing empty directories", async () => {
  await mkdir(join(directory, "empty"));
  const result = run(["empty", "--template", "vite", "--no-git", "--no-install"]);
  assert.equal(result.status, 0, result.stderr + result.stdout);
});

test("installs in the generated directory and preserves projects on failure", async () => {
  const bin = join(directory, "bin");
  await mkdir(bin);
  const bun = join(bin, "bun");
  await writeFile(bun, '#!/bin/sh\nprintf "%s" "$1" > install-argument\nexit 0\n');
  await chmod(bun, 0o755);
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}` };
  const result = run(["installed", "--template", "vite", "--no-git", "--install"], env);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.equal(await readFile(join(directory, "installed/install-argument"), "utf8"), "install");
  await writeFile(bun, "#!/bin/sh\nexit 42\n");
  const failed = run(["failed-install", "--template", "vite", "--no-git", "--install"], env);
  assert.equal(failed.status, 1);
  assert.match(failed.stdout, /bun install/);
  assert.ok(await readFile(join(directory, "failed-install/package.json"), "utf8"));
});

const rtlEntries = {
  vite: ["index.html", "src/main.tsx"],
  nextjs: ["src/app/layout.tsx", "src/app/layout.tsx"],
  astro: ["src/pages/index.astro", "src/components/starter-page.tsx"],
  "react-router": ["app/root.tsx", "app/root.tsx"],
  "tanstack-start": ["src/routes/__root.tsx", "src/routes/__root.tsx"],
};

for (const { value } of frameworks) {
  test(`creates an RTL ${value} workspace with standard button cursors`, async () => {
    const name = `workspace-${value}`;
    const result = run([
      name,
      "--template",
      value,
      "--no-git",
      "--no-install",
      "--monorepo",
      "--preset",
      "z1336201",
      "--rtl",
      "--no-pointer",
    ]);
    assert.equal(result.status, 0, result.stderr + result.stdout);
    const root = join(directory, name);
    const app = join(root, "apps/web");
    const manifest = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
    const appManifest = JSON.parse(await readFile(join(app, "package.json"), "utf8"));
    assert.deepEqual(manifest.workspaces, ["apps/*", "packages/*"]);
    assert.equal(manifest.scripts.dev, "bun run --cwd apps/web dev");
    assert.equal(appManifest.name, `${name}-web`);
    assert.ok((await readdir(root)).includes(".gitignore"));
    assert.ok((await readdir(root)).includes("LICENSE"));
    const [document, react] = rtlEntries[value];
    assert.match(await readFile(join(app, document), "utf8"), /<html lang="en" dir="rtl"/);
    const entry = await readFile(join(app, react), "utf8");
    assert.match(entry, /<DirectionProvider direction="rtl">/);
    const styles = await readFile(join(app, "src/styles.css"), "utf8");
    assert.match(styles, /button:enabled\s*\{\s*cursor: auto;/);
    assert.match(styles, /a\[href\]\s*\{\s*cursor: pointer;/);
    assert.match(styles, /zenos:preset:theme:start/);
    assert.match(styles, /@media \(prefers-color-scheme: dark\)/);
    assert.match(styles, /--font-heading: Georgia/);
  });
}

test("keeps the pointer cursor with --pointer", async () => {
  const result = run([
    "with-pointer",
    "--template",
    "vite",
    "--no-git",
    "--no-install",
    "--pointer",
  ]);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  const styles = await readFile(join(directory, "with-pointer/src/styles.css"), "utf8");
  assert.match(styles, /button:enabled\s*\{\s*cursor: pointer;/);
});

test("applies a preset to a standalone app without installing dependencies", async () => {
  const args = ["--template", "vite", "--no-git", "--no-install", "--preset"];
  const invalid = run(["invalid-preset", ...args, "z1999999"]);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /valid Zenos Playground preset/);
  assert.ok(!(await readdir(directory)).includes("invalid-preset"));

  const valid = run(["with-preset", ...args, "z1336201"]);
  assert.equal(valid.status, 0, valid.stderr + valid.stdout);
  const styles = await readFile(join(directory, "with-preset/src/styles.css"), "utf8");
  assert.match(styles, /--radius-sm: 0;/);
  assert.match(styles, /--font-heading: Georgia/);
  assert.match(styles, /@import "@zentara-co\/zenos-ui\/tailwind.css";/);
});
