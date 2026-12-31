// Gives what waits in .changes the next version: the notes become a section of CHANGELOG.md, the files go, and every
// file that names the version follows. Pull requests write notes and never a version, so two of them can't want the same.
// Uses nothing but Node, as the release workflow runs it without installing anything.
// Usage: node scripts/version.mjs [--check]   (--check only reads the notes and fails on one that is not written right)
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const DIR = ".changes";
const PACKAGES = ["packages/pages", "packages/react", "packages/solid"];
const SAME = "- The same in `@interspan/solid`.";

const read = (file) => readFileSync(join(root, file), "utf8");
const write = (file, text) => writeFileSync(join(root, file), text);

const names = existsSync(join(root, DIR)) ? readdirSync(join(root, DIR)).filter((f) => f !== "README.md").sort() : [];
const problems = [];
const changes = names.map((name) => {
  const [bump, ...lines] = read(join(DIR, name)).split("\n").map((l) => l.trimEnd()).filter(Boolean);
  const notes = lines.filter((l) => l.startsWith("- "));
  const titles = lines.filter((l) => !l.startsWith("- "));
  const bad = (what) => problems.push(`${DIR}/${name}: ${what}`);
  if (!name.endsWith(".md")) bad("is not a .md file");
  if (bump !== "minor" && bump !== "patch") bad(`starts with "${bump ?? ""}", not minor or patch`);
  if (!notes.length) bad('has no note, a line that starts with "- "');
  if (titles.length > 1 || (titles.length && lines[0] !== titles[0])) bad('has a line that is neither the title, before the notes, nor a note that starts with "- "');
  if (titles[0]?.startsWith("#")) bad("has a heading. The title is a plain line");
  return { name, bump, title: titles[0], notes };
});
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
if (process.argv.includes("--check") || !changes.length) {
  console.log(changes.length ? `version: ${changes.length} waiting in ${DIR}` : `version: nothing waits in ${DIR}`);
  process.exit(0);
}

// In the order they were merged. A file git doesn't have yet comes last.
const added = execFileSync("git", ["log", "--first-parent", "--reverse", "--diff-filter=A", "--format=", "--name-only", "--", DIR], { cwd: root, encoding: "utf8" }).split("\n");
const order = ({ name }) => {
  const at = added.lastIndexOf(`${DIR}/${name}`);
  return at < 0 ? added.length : at;
};
changes.sort((a, b) => order(a) - order(b));

const old = JSON.parse(read("packages/pages/package.json")).version;
const [major, minor, patch] = old.split(".").map(Number);
const big = changes.some((c) => c.bump === "minor");
const version = big ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`;

// One title, from the newest feature that has one, or else the newest fix. "The same in SolidJS" is said once, under the
// notes it is true of.
const title = (changes.findLast((c) => c.title && c.bump === "minor") ?? changes.findLast((c) => c.title))?.title;
const both = changes.filter((c) => c.notes.includes(SAME));
const notes = [
  ...both.flatMap((c) => c.notes.filter((n) => n !== SAME)),
  ...(both.length ? [SAME] : []),
  ...changes.filter((c) => !both.includes(c)).flatMap((c) => c.notes),
];
const date = new Date().toISOString().slice(0, 10);
const section = `## ${version} (${date})\n\n${title ? `${title}\n\n` : ""}${notes.join("\n")}\n\n`;

function edit(file, change) {
  const before = read(file);
  const after = change(before);
  if (after === before) throw new Error(`${file} does not name ${old}`);
  write(file, after);
}
edit("CHANGELOG.md", (text) => text.replace(/^## /m, () => `${section}## `));
for (const at of PACKAGES) edit(`${at}/package.json`, (text) => text.replace(`"version": "${old}"`, `"version": "${version}"`));
edit("package-lock.json", (text) => {
  const lock = JSON.parse(text);
  for (const at of PACKAGES) lock.packages[at].version = version;
  return `${JSON.stringify(lock, null, 2)}\n`;
});
// Built files that name the version. Building them again gives the same.
const tarball = (v) => `/v${v}/interspan-solid-${v}.tgz`;
edit("packages/pages/registry.json", (text) => text.replace(`"version": "${old}"`, `"version": "${version}"`).replaceAll(tarball(old), tarball(version)));
edit("skills/interspan/SKILL.md", (text) => text.replaceAll(tarball(old), tarball(version)));
for (const { name } of changes) rmSync(join(root, DIR, name));
console.log(version);
