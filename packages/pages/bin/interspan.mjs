#!/usr/bin/env node
// interspan: copies components into a project. No dependencies and no network: the files come from this package,
// so `npx interspan@0.27.0 add button` always copies the code of 0.27.0, with everything it needs.
//
//   npx interspan add button tabs   copy components and the base they need
//   npx interspan add dashboard     copy a block, a whole screen, and install the package it imports from; in a SolidJS app, as SolidJS
//   npx interspan add --all         copy every component
//   npx interspan list              show what can be added
//   npx interspan lint [paths]      strict styling: fail where a stylesheet restyles a component (opt in)
//
// Options: --dir <path> (default components/interspan), --overwrite, --no-install, --overrides (lint).
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"));
const { items, version } = manifest;
const blocks = manifest.blocks ?? [];

const args = process.argv.slice(2);
const command = args[0];
const stop = (words) => {
  console.error(words);
  process.exit(1);
};

function usage(code) {
  console.log(`interspan ${version}

  npx interspan add <name...>   copy components and the base they need
  npx interspan add <block>     copy a block into ${manifest.blockTarget} and install interspan
  npx interspan add --all       copy every component
  npx interspan list            show what can be added
  npx interspan lint [paths]    strict styling: fail where a stylesheet restyles a component
                                --overrides leaves raw values alone, --words also finds words joined by a dot or a bar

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
if (command !== "add") usage(command && command !== "--help" ? 1 : 0);

// Read once and strictly: a flag that is not known stops here, before any file is written where nobody asked for it.
let to;
let isAll = false;
let isOverwriting = false;
let isInstalling = true;
const names = [];
for (let i = 1; i < args.length; i++) {
  const [name, ...rest] = args[i].split("=");
  if (name === "--dir") {
    to = rest.length ? rest.join("=") : args[++i];
    if (!to || to.startsWith("-")) stop("--dir needs a path: --dir components/ui");
  } else if (args[i] === "--all") isAll = true;
  else if (args[i] === "--overwrite") isOverwriting = true;
  else if (args[i] === "--no-install") isInstalling = false;
  else if (args[i].startsWith("-")) stop(`${args[i]} is not an option of add. Run npx interspan to see them.`);
  else names.push(args[i]);
}

// Blocks are whole screens that import from the package, so they are copied on their own and the package is installed.
const wantedBlocks = isAll ? [] : [...new Set(names)].filter((n) => blocks.includes(n));
const wanted = isAll ? Object.keys(items) : names.filter((n) => !blocks.includes(n));
if (!wanted.length && !wantedBlocks.length) usage(1);
const unknown = wanted.filter((n) => !Object.hasOwn(items, n));
if (unknown.length) stop(`Not in interspan ${version}: ${unknown.join(", ")}. Run npx interspan list.`);

// Everything the names need, the base first, each once. Two items can need each other, as Field and Picker do.
const order = [];
const seen = new Set();
const visit = (name) => {
  if (seen.has(name)) return;
  seen.add(name);
  for (const need of name === "base" ? [] : ["base", ...(items[name].needs ?? [])]) visit(need);
  order.push(name);
};
wanted.forEach(visit);

// What the project draws with: its own package first, then the framework it has. React when neither says.
const has = (() => {
  try {
    const own = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8"));
    return (name) => Boolean(own.dependencies?.[name] ?? own.devDependencies?.[name]);
  } catch {
    return () => false;
  }
})();
const isSolid = has("@interspan/solid") || (has("solid-js") && !has("react") && !has("interspan") && !has("@interspan/react"));
if (isSolid && wanted.length) {
  console.error("Components are copied as React. In a SolidJS app, use them from @interspan/solid, and add blocks: npx interspan list.");
  process.exit(1);
}

if (wantedBlocks.length) {
  const blockDir = to ?? manifest.blockTarget;
  const isScoped = !isSolid && has("@interspan/react") && !has("interspan");
  for (const name of wantedBlocks) {
    const file = join(process.cwd(), blockDir, `${name}.tsx`);
    if (existsSync(file) && !isOverwriting) {
      console.log(`${relative(process.cwd(), file)} is already there, kept (--overwrite replaces it)`);
      continue;
    }
    mkdirSync(dirname(file), { recursive: true });
    const source = readFileSync(join(root, "dist", "blocks", isSolid ? "solid" : "", `${name}.tsx`), "utf8");
    // The same components under the name this project already has them by.
    writeFileSync(file, isScoped ? source.replaceAll('"interspan/pages"', '"@interspan/react"').replaceAll('"interspan/', '"@interspan/react/') : source);
    console.log(`Added ${relative(process.cwd(), file)}`);
  }
  const need = isSolid
    ? { has: has("@interspan/solid"), from: manifest.solid, style: "@interspan/solid/style.css" }
    : { has: has("interspan") || isScoped, from: `interspan@${version}`, style: isScoped ? "@interspan/react/style.css" : "interspan/pages/style.css" };
  if (!need.has) {
    const manager = existsSync("bun.lock") || existsSync("bun.lockb") ? "bun" : existsSync("pnpm-lock.yaml") ? "pnpm" : existsSync("yarn.lock") ? "yarn" : "npm";
    const install = [manager, manager === "npm" ? "install" : "add", need.from];
    if (!isInstalling) console.log(`\nInstall: ${install.join(" ")}`);
    else {
      console.log(`\n${install.join(" ")}`);
      const run = spawnSync(install[0], install.slice(1), { stdio: "inherit", shell: process.platform === "win32" });
      if (run.status !== 0) console.log(`Install failed. Run it yourself: ${install.join(" ")}`);
    }
  }
  console.log(`\nImport once, in the root layout:\n  import "${need.style}";`);
  if (!wanted.length) process.exit(0);
}

const dir = to ?? manifest.target;
const copied = [];
const kept = [];
for (const file of new Set(order.flatMap((n) => items[n].files))) {
  const path = join(process.cwd(), dir, file);
  if (existsSync(path) && !isOverwriting) {
    kept.push(file);
    continue;
  }
  mkdirSync(dirname(path), { recursive: true });
  copyFileSync(join(root, "src", file), path);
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
  if (!isInstalling) console.log(`\nInstall: ${install.join(" ")}`);
  else {
    console.log(`\n${install.join(" ")}`);
    const run = spawnSync(install[0], install.slice(1), { stdio: "inherit", shell: process.platform === "win32" });
    if (run.status !== 0) console.log(`Install failed. Run it yourself: ${install.join(" ")}`);
  }
}

console.log(`\nImport once, in the root layout:\n${styles.map((f) => `  import "@/${dir}/${f}";`).join("\n")}`);
if (order.includes("base") && copied.includes("fonts.css"))
  console.log(`\nfonts.css loads Respan Mono from /fonts/respan-mono/: unzip ${manifest.site}/fonts/RespanMono.zip into public/fonts/respan-mono.`);
