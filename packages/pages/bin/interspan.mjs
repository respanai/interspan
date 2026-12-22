#!/usr/bin/env node
// interspan: copies components into a project. No dependencies and no network: the files come from this package,
// so `npx interspan@0.27.0 add button` always copies the code of 0.27.0, with everything it needs.
//
//   npx interspan add button tabs   copy components and the base they need
//   npx interspan add dashboard     copy a block, a whole screen, and install the package it imports from
//   npx interspan add --all         copy every component
//   npx interspan list              show what can be added
//   npx interspan lint [paths]      strict styling: fail where a stylesheet restyles a component (opt in)
//
// Options: --dir <path> (default components/interspan), --overwrite, --no-install, --overrides (lint).
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"));
const { items, version } = manifest;
const blocks = manifest.blocks ?? [];

const args = process.argv.slice(2);
const command = args[0];
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
};
const names = args.slice(1).filter((a, i, all) => !a.startsWith("--") && all[i - 1] !== "--dir");

function usage(code) {
  console.log(`interspan ${version}

  npx interspan add <name...>   copy components and the base they need
  npx interspan add <block>     copy a block into ${manifest.blockTarget} and install interspan
  npx interspan add --all       copy every component
  npx interspan list            show what can be added
  npx interspan lint [paths]    strict styling: fail where a stylesheet restyles a component

  --dir <path>    where the files go (default ${manifest.target}, blocks ${manifest.blockTarget})
  --overwrite     replace files that are already there
  --no-install    copy only; print the packages to install
  --overrides     lint: leave out raw values, report only what restyles a component`);
  process.exit(code);
}

if (command === "list") {
  for (const [name, item] of Object.entries(items)) {
    const needs = item.needs?.length ? `  needs ${item.needs.join(", ")}` : "";
    console.log(`${name.padEnd(16)}${needs}`);
  }
  if (blocks.length) {
    console.log("\nBlocks");
    for (const name of blocks) console.log(name);
  }
  process.exit(0);
}
if (command === "lint") {
  const { run } = await import("./lint.mjs");
  process.exit(run(args.slice(1), { vendored: manifest.target }));
}
if (command !== "add") usage(command ? 1 : 0);

// Blocks are whole screens that import from the package, so they are copied on their own and the package is installed.
const wantedBlocks = flag("--all") ? [] : names.filter((n) => blocks.includes(n));
const wanted = flag("--all") ? Object.keys(items) : names.filter((n) => !blocks.includes(n));
if (!wanted.length && !wantedBlocks.length) usage(1);
const unknown = wanted.filter((n) => !items[n]);
if (unknown.length) {
  console.error(`Not in interspan ${version}: ${unknown.join(", ")}. Run npx interspan list.`);
  process.exit(1);
}

// Everything the names need, the base first, each once.
const order = [];
const visit = (name) => {
  if (order.includes(name)) return;
  for (const need of name === "base" ? [] : ["base", ...(items[name].needs ?? [])]) visit(need);
  order.push(name);
};
wanted.forEach(visit);

if (wantedBlocks.length) {
  const blockDir = option("--dir") ?? manifest.blockTarget;
  for (const name of wantedBlocks) {
    const to = join(process.cwd(), blockDir, `${name}.tsx`);
    if (existsSync(to) && !flag("--overwrite")) {
      console.log(`${relative(process.cwd(), to)} is already there, kept (--overwrite replaces it)`);
      continue;
    }
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(root, "dist", "blocks", `${name}.tsx`), to);
    console.log(`Added ${relative(process.cwd(), to)}`);
  }
  const hasPackage = (() => {
    try {
      const own = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8"));
      return Boolean(own.dependencies?.interspan ?? own.devDependencies?.interspan);
    } catch {
      return false;
    }
  })();
  if (!hasPackage) {
    const manager = existsSync("bun.lock") || existsSync("bun.lockb") ? "bun" : existsSync("pnpm-lock.yaml") ? "pnpm" : existsSync("yarn.lock") ? "yarn" : "npm";
    const install = [manager, manager === "npm" ? "install" : "add", `interspan@${version}`];
    if (flag("--no-install")) console.log(`\nInstall: ${install.join(" ")}`);
    else {
      console.log(`\n${install.join(" ")}`);
      const run = spawnSync(install[0], install.slice(1), { stdio: "inherit", shell: process.platform === "win32" });
      if (run.status !== 0) console.log(`Install failed. Run it yourself: ${install.join(" ")}`);
    }
  }
  console.log(`\nImport once, in the root layout:\n  import "interspan/pages/style.css";`);
  if (!wanted.length) process.exit(0);
}

const dir = option("--dir") ?? manifest.target;
const copied = [];
const kept = [];
for (const file of new Set(order.flatMap((n) => items[n].files))) {
  const to = join(process.cwd(), dir, file);
  if (existsSync(to) && !flag("--overwrite")) {
    kept.push(file);
    continue;
  }
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(join(root, "src", file), to);
  copied.push(file);
}

const packages = [...new Set(order.flatMap((n) => items[n].packages ?? []))];
const styles = order.flatMap((n) => items[n].files.filter((f) => f.endsWith(".css")));

console.log(`\nAdded ${order.join(", ")} to ${relative(process.cwd(), join(process.cwd(), dir)) || "."}`);
if (copied.length) console.log(`  ${copied.length} files copied`);
if (kept.length) console.log(`  ${kept.length} already there, kept (--overwrite replaces them): ${kept.join(", ")}`);

if (packages.length) {
  const manager = existsSync("bun.lock") || existsSync("bun.lockb") ? "bun" : existsSync("pnpm-lock.yaml") ? "pnpm" : existsSync("yarn.lock") ? "yarn" : "npm";
  const install = [manager, manager === "npm" ? "install" : "add", ...packages];
  if (flag("--no-install")) console.log(`\nInstall: ${install.join(" ")}`);
  else {
    console.log(`\n${install.join(" ")}`);
    const run = spawnSync(install[0], install.slice(1), { stdio: "inherit", shell: process.platform === "win32" });
    if (run.status !== 0) console.log(`Install failed. Run it yourself: ${install.join(" ")}`);
  }
}

console.log(`\nImport once, in the root layout:\n${styles.map((f) => `  import "@/${dir}/${f}";`).join("\n")}`);
if (order.includes("base") && copied.includes("fonts.css"))
  console.log(`\nfonts.css loads Respan Mono from /fonts/respan-mono/: unzip ${manifest.site}/fonts/RespanMono.zip into public/fonts/respan-mono.`);
