#!/usr/bin/env bun
import { cancel, intro, isCancel, log, outro, select, text } from "@clack/prompts";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { checkDestination, createProject, frameworks, validateName } from "./project.js";

const usage = `Usage: bunx @zentara-co/create-zenos-app@latest [project-name] [options]

Options:
  --template <name>  vite, nextjs, astro, react-router, tanstack-start
  --git             Initialize Git without prompting
  --no-git          Skip Git initialization
  --install         Install dependencies with Bun without prompting
  --no-install      Skip dependency installation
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
  const result = spawnSync(command, args, { cwd, stdio: "inherit" });
  if (result.error || result.status !== 0) {
    throw new Error(result.error?.message ?? `${command} exited with status ${result.status}`);
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      template: { type: "string" },
      git: { type: "boolean" },
      "no-git": { type: "boolean" },
      install: { type: "boolean" },
      "no-install": { type: "boolean" },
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
  for (const key of ["git", "install"]) {
    if (values[key] && values[`no-${key}`]) throw new Error(`Use either --${key} or --no-${key}.`);
  }
  if (values.template && !frameworks.some(({ value }) => value === values.template)) {
    throw new Error(`Unknown template: ${values.template}`);
  }
  const needsPrompts =
    !positionals[0] ||
    !values.template ||
    (!values.git && !values["no-git"]) ||
    (!values.install && !values["no-install"]);
  if (needsPrompts && !process.stdin.isTTY) {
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
  async function yesNo(key, message) {
    if (values[key]) return true;
    if (values[`no-${key}`]) return false;
    return answer(
      await select({
        message,
        options: [
          { value: true, label: "Yes" },
          { value: false, label: "No" },
        ],
        initialValue: true,
      }),
    );
  }
  const git = await yesNo("git", "Initialize a new git repository?");
  const install = await yesNo("install", "Install dependencies with bun?");
  const destination = await createProject({
    name,
    template,
    cwd: process.cwd(),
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
      run("bun", ["install"], destination);
      installed = true;
    } catch (error) {
      failed = true;
      log.warn(
        `Project created, but dependency installation failed: ${error.message}\nRetry inside ${name}: bun install`,
      );
    }
  }
  outro(
    `Project created in ${destination}\n\n  cd ${name}\n${installed ? "" : "  bun install\n"}  bun run dev`,
  );
  if (failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
});
