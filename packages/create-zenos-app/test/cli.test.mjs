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

function run(args, env = { ...process.env, npm_config_user_agent: "npm/10.9.2" }) {
  return spawnSync(process.execPath, [cli, ...args], { cwd: directory, encoding: "utf8", env });
}

test("help and version work without a terminal", async () => {
  assert.ok((await readFile(cli, "utf8")).startsWith("#!/usr/bin/env node\n"));
  assert.equal(run(["--help"]).status, 0);
  const manifest = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(run(["--version"]).stdout.trim(), manifest.version);
});

for (const [manager, version] of [
  ["npm", "10.9.2"],
  ["pnpm", "10.12.4"],
  ["yarn", "4.9.2"],
  ["bun", "1.3.4"],
]) {
  test(`detects ${manager} and installs without any other package manager on PATH`, async () => {
    const bin = join(directory, `bin-${manager}`);
    await mkdir(bin);
    await symlink(process.execPath, join(bin, "node"));
    const installer = join(bin, manager);
    await writeFile(installer, '#!/bin/sh\nprintf "%s" "$1" > install-argument\n');
    await chmod(installer, 0o755);
    const env = { ...process.env, PATH: bin, npm_config_user_agent: `${manager}/${version}` };
    const name = `detected-${manager}`;
    const result = spawnSync(
      cli,
      [name, "--template", "vite", "--monorepo", "--no-git", "--install"],
      { cwd: directory, encoding: "utf8", env },
    );
    assert.equal(result.status, 0, result.stderr + result.stdout);
    const root = join(directory, name);
    assert.equal(await readFile(join(root, "install-argument"), "utf8"), "install");
    assert.match(result.stdout, new RegExp(`${manager} run dev`));
    const manifest = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
    assert.equal(manifest.packageManager, `${manager}@${version}`);
    const readme = await readFile(join(root, "apps/web/README.md"), "utf8");
    assert.ok(readme.includes(`${manager} install`));
    assert.ok(readme.includes(`${manager} run dev`));
    if (manager !== "bun") assert.ok(!readme.includes("bun "));
    if (manager === "pnpm")
      assert.match(await readFile(join(root, "pnpm-workspace.yaml"), "utf8"), /apps\/\*/);
    if (manager === "yarn")
      assert.equal(await readFile(join(root, ".yarnrc.yml"), "utf8"), "nodeLinker: node-modules\n");
  });
}

test("package-manager override takes precedence over the launcher", async () => {
  const result = run([
    "override-manager",
    "--template",
    "vite",
    "--no-git",
    "--no-install",
    "--package-manager",
    "pnpm",
  ]);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  const root = join(directory, "override-manager");
  const manifest = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
  assert.match(manifest.packageManager, /^pnpm@/);
  assert.match(result.stdout, /pnpm install/);
  assert.ok((await readFile(join(root, "README.md"), "utf8")).includes("pnpm run dev"));
});

for (const [manager, version, runner, prefix] of [
  ["npm", "10.9.2", "npx", "--yes "],
  ["pnpm", "10.12.4", "pnpm", "dlx "],
  ["yarn", "4.9.2", "yarn", "dlx "],
  ["yarn", "1.22.22", "npx", "--yes "],
  ["bun", "1.3.4", "bunx", ""],
]) {
  test(`installs agents and skills using ${manager} ${version}`, async () => {
    const bin = join(directory, `agent-bin-${manager}-${version}`);
    await mkdir(bin);
    const executable = join(bin, runner);
    await writeFile(executable, '#!/bin/sh\nprintf "%s\\n" "$*" >> agent-commands\n');
    await chmod(executable, 0o755);
    const name = `agent-${manager}-${version.replaceAll(".", "-")}`;
    const result = run([name, "--template", "vite", "--no-git", "--no-install", "--agent-skill"], {
      ...process.env,
      PATH: bin,
      npm_config_user_agent: `${manager}/${version}`,
    });
    assert.equal(result.status, 0, result.stderr + result.stdout);
    assert.equal(
      await readFile(join(directory, name, "agent-commands"), "utf8"),
      `${prefix}@zentara-co/zenos-cli init --features agents\n${prefix}@zentara-co/zenos-cli init --features skills\n`,
    );
  });
}

test("agent setup honors the manager override and runs at the workspace root", async () => {
  const bin = join(directory, "agent-override-bin");
  await mkdir(bin);
  const executable = join(bin, "bunx");
  await writeFile(executable, '#!/bin/sh\nprintf "%s\\n" "$*" >> agent-commands\n');
  await chmod(executable, 0o755);
  const result = run(
    [
      "agent-override",
      "--template",
      "vite",
      "--no-git",
      "--no-install",
      "--agent-skill",
      "--monorepo",
      "--package-manager",
      "bun",
    ],
    { ...process.env, PATH: bin, npm_config_user_agent: "npm/10.9.2" },
  );
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.match(
    await readFile(join(directory, "agent-override/agent-commands"), "utf8"),
    /--features agents\n.*--features skills\n/,
  );
});

test("agent setup failures preserve the project and show retry commands", async () => {
  const bin = join(directory, "agent-failure-bin");
  await mkdir(bin);
  const executable = join(bin, "bunx");
  await writeFile(executable, '#!/bin/sh\nprintf "%s\\n" "$*" >> agent-commands\nexit 42\n');
  await chmod(executable, 0o755);
  const result = run(
    ["agent-failure", "--template", "vite", "--no-git", "--no-install", "--agent-skill"],
    { ...process.env, PATH: bin, npm_config_user_agent: "bun/1.3.4" },
  );
  assert.equal(result.status, 1);
  for (const feature of ["agents", "skills"]) {
    assert.ok(result.stdout.includes(`bunx @zentara-co/zenos-cli init --features ${feature}`));
  }
  assert.ok(await readFile(join(directory, "agent-failure/package.json"), "utf8"));
  assert.equal(
    (await readFile(join(directory, "agent-failure/agent-commands"), "utf8")).trim().split("\n")
      .length,
    2,
  );
});

test("skips agent setup when declined", async () => {
  const result = run(
    ["without-agents", "--template", "vite", "--no-git", "--no-install", "--no-agent-skill"],
    { ...process.env, PATH: "", npm_config_user_agent: "bun/1.3.4" },
  );
  assert.equal(result.status, 0, result.stderr + result.stdout);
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
    ["app", "--template", "vite", "--no-git", "--no-install", "--package-manager", "unknown"],
    ["app", "--git", "--no-git"],
    ["app", "--agent-skill", "--no-agent-skill"],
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
  const npm = join(bin, "npm");
  await writeFile(npm, '#!/bin/sh\nprintf "%s" "$1" > install-argument\nexit 0\n');
  await chmod(npm, 0o755);
  const env = {
    ...process.env,
    npm_config_user_agent: "npm/10.9.2",
    PATH: `${bin}:${process.env.PATH}`,
  };
  const result = run(["installed", "--template", "vite", "--no-git", "--install"], env);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.equal(await readFile(join(directory, "installed/install-argument"), "utf8"), "install");
  await writeFile(npm, "#!/bin/sh\nexit 42\n");
  const failed = run(["failed-install", "--template", "vite", "--no-git", "--install"], env);
  assert.equal(failed.status, 1);
  assert.match(failed.stdout, /npm install/);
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
    assert.equal(manifest.scripts.dev, "turbo run dev");
    assert.equal(manifest.scripts.build, "turbo run build");
    assert.equal(manifest.packageManager, "npm@10.9.2");
    assert.ok(manifest.devDependencies.turbo);
    const turbo = JSON.parse(await readFile(join(root, "turbo.json"), "utf8"));
    assert.deepEqual(turbo.tasks.build.dependsOn, ["^build"]);
    assert.deepEqual(turbo.tasks.dev, { cache: false, persistent: true });
    assert.equal(turbo.tasks.format.cache, false);
    const output =
      value === "nextjs" ? ".next/**" : value === "react-router" ? "build/**" : "dist/**";
    assert.ok(turbo.tasks.build.outputs.includes(output));
    const server = value === "nextjs" || value === "react-router" ? "start" : "preview";
    assert.deepEqual(turbo.tasks[server], { dependsOn: ["build"], cache: false, persistent: true });
    assert.match(await readFile(join(root, ".gitignore"), "utf8"), /^\.turbo\/$/m);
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
