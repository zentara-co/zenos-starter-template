#!/usr/bin/env node
import { cancel, intro, isCancel, log, outro, select, text } from "@clack/prompts";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { checkDestination, createProject, frameworks, validateName } from "./project.js";
import { decodePreset } from "./preset-stylesheet.generated.js";
import { detectPackageManager, zenosInitCommand } from "./package-manager.js";

const usage = `Usage: npx @zentara-co/create-zenos-app@latest [project-name] [options]

Options:
  --template <name>  vite, nextjs, astro, react-router, tanstack-start
  --preset <code>    Apply a Zenos Playground theme preset
  --no-preset       Skip the preset prompt
  --git             Initialize Git without prompting
  --no-git          Skip Git initialization
  --package-manager <name>  npm, pnpm, yarn, bun (detected from the caller)
  --install         Install dependencies without prompting
  --no-install      Skip dependency installation
  --agent-skill     Install Zenos agent instructions and skills
  --no-agent-skill  Skip Zenos agent instructions and skills
  --pointer         Use a pointer cursor on enabled buttons (default)
  --no-pointer      Use the browser's default button cursor
  --monorepo        Create a Turborepo with the app in apps/web
  --no-monorepo     Create a standalone app
  --rtl             Configure right-to-left layout
  --no-rtl          Use left-to-right layout
  --help, -h        Show help
  --version, -v     Show version`;

function answer(value) {
  if (isCancel(value)) {
    cancel("Project creation cancelled.");
    process.exit(0);
  }
  return value;
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32" && command !== "git",
  });
  if (result.error || result.status !== 0) {
    throw new Error(result.error?.message ?? `${command} exited with status ${result.status}`);
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      template: { type: "string" },
      "package-manager": { type: "string" },
      preset: { type: "string" },
      "no-preset": { type: "boolean" },
      git: { type: "boolean" },
      "no-git": { type: "boolean" },
      install: { type: "boolean" },
      "no-install": { type: "boolean" },
      "agent-skill": { type: "boolean" },
      "no-agent-skill": { type: "boolean" },
      pointer: { type: "boolean" },
      "no-pointer": { type: "boolean" },
      monorepo: { type: "boolean" },
      "no-monorepo": { type: "boolean" },
      rtl: { type: "boolean" },
      "no-rtl": { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });
  if (values.help) return console.log(usage);
  if (values.version) {
    return console.log(
      JSON.parse(readFileSync(new URL("../package.json", import.meta.url))).version,
    );
  }
  if (positionals.length > 1) throw new Error("Pass only one project name.");
  const packageManager = detectPackageManager(values["package-manager"]);
  for (const key of ["git", "install", "agent-skill", "pointer", "monorepo", "rtl", "preset"]) {
    if (values[key] !== undefined && values[`no-${key}`]) {
      throw new Error(`Use either --${key} or --no-${key}.`);
    }
  }
  if (values.template && !frameworks.some(({ value }) => value === values.template)) {
    throw new Error(`Unknown template: ${values.template}`);
  }
  let preset = values.preset === undefined ? undefined : decodePreset(values.preset);
  if (preset === null)
    throw new Error("Provide a valid Zenos Playground preset with --preset <code>.");
  const needsPrompts =
    !positionals[0] ||
    !values.template ||
    (!values.git && !values["no-git"]) ||
    (!values.install && !values["no-install"]);
  const interactive = Boolean(process.stdin.isTTY);
  if (needsPrompts && !interactive) {
    throw new Error(
      "Interactive terminal required. Supply a project name, --template, --git/--no-git, and --install/--no-install to run without prompts.",
    );
  }

  intro("Create a Zenos app");
  const name =
    positionals[0] ??
    answer(
      await text({
        message: "Enter project name:",
        placeholder: "my-zenos-app",
        validate: validateName,
      }),
    );
  const invalidName = validateName(name);
  if (invalidName) throw new Error(invalidName);
  await checkDestination(resolve(process.cwd(), name));
  const template =
    values.template ??
    answer(
      await select({
        message: "Select a framework:",
        options: frameworks,
        initialValue: "vite",
      }),
    );
  async function yesNo(key, message, initialValue) {
    if (values[key]) return true;
    if (values[`no-${key}`]) return false;
    if (!interactive) return initialValue;
    return answer(
      await select({
        message,
        options: [
          { value: true, label: "Yes" },
          { value: false, label: "No" },
        ],
        initialValue,
      }),
    );
  }
  const pointer = await yesNo("pointer", "Use a pointer cursor on buttons?", true);
  const monorepo = await yesNo("monorepo", "Create a monorepo with Turborepo?", false);
  const rtl = await yesNo("rtl", "Enable RTL support?", false);
  if (preset === undefined && interactive && !values["no-preset"]) {
    const code = answer(
      await text({
        message: "Playground preset code (optional)",
        placeholder: "z1100000",
        validate: (value) =>
          value?.trim() && !decodePreset(value)
            ? "Enter a valid Zenos Playground preset code."
            : undefined,
      }),
    );
    preset = decodePreset(code) ?? undefined;
  }
  const git = await yesNo("git", "Initialize a new git repository?", true);
  const install = await yesNo("install", `Install dependencies with ${packageManager.name}?`, true);
  const agentSkill = await yesNo("agent-skill", "Install the zenos agent skill?", false);
  const destination = await createProject({
    name,
    template,
    preset,
    cwd: process.cwd(),
    pointer,
    monorepo,
    rtl,
    packageManager,
    templatesDirectory: fileURLToPath(new URL("../templates/", import.meta.url)),
  });
  let failed = false;
  let installed = false;
  if (git) {
    try {
      run("git", ["init", "--initial-branch=main", "--", destination], process.cwd());
    } catch (error) {
      failed = true;
      log.warn(
        `Project created, but Git initialization failed: ${error.message}\nRetry inside ${name}: git init`,
      );
    }
  }
  if (install) {
    try {
      run(packageManager.name, ["install"], destination);
      installed = true;
    } catch (error) {
      failed = true;
      log.warn(
        `Project created, but dependency installation failed: ${error.message}\nRetry inside ${name}: ${packageManager.name} install`,
      );
    }
  }
  if (agentSkill) {
    for (const feature of ["agents", "skills"]) {
      const { command, args } = zenosInitCommand(packageManager, feature);
      try {
        run(command, args, destination);
      } catch (error) {
        failed = true;
        log.warn(
          `Project created, but Zenos ${feature} installation failed: ${error.message}\nRetry inside ${name}: ${command} ${args.join(" ")}`,
        );
      }
    }
  }
  outro(
    `Project created in ${destination}\n\n  cd ${name}\n${installed ? "" : `  ${packageManager.name} install\n`}  ${packageManager.name} run dev`,
  );
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
});
