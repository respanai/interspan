// Packs every version on main that npm does not have yet into <out>/<version>/, oldest first: the tarballs, the notes
// from CHANGELOG.md and the commit it was packed from. Merges close together can leave several versions waiting.
// Runs without credentials. The release workflow uploads what it leaves.
// Usage: node scripts/release-pack.mjs <out> [--list]
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const PACKAGES = ["packages/pages", "packages/react", "packages/solid"];
const NAMES = ["interspan", "@interspan/react", "@interspan/solid"];
// A version this far behind was passed over on purpose or cannot be built.
const LIMIT = 10;

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 26 }).trim();
const newer = (a, b) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  const at = x.findIndex((n, i) => n !== y[i]);
  return at >= 0 && x[at] > y[at];
};
// The versions npm has of a package, or null when npm has no such package.
async function onNpm(name) {
  const res = await fetch(`https://registry.npmjs.org/${name.replace("/", "%2f")}`, { headers: { "cache-control": "no-cache" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`npm answered ${res.status} for ${name}`);
  return Object.keys((await res.json()).versions);
}

const [out, list] = process.argv.slice(2);
if (!out) {
  console.error("usage: release-pack.mjs <out> [--list]");
  process.exit(2);
}

// Each version with the last commit that carries it, newest first, so a fix made without a new version is packed too.
const carried = new Map();
for (const sha of git("log", "--first-parent", "-200", "--format=%H").split("\n")) {
  const { version } = JSON.parse(git("show", `${sha}:packages/pages/package.json`));
  if (!carried.has(version)) carried.set(version, sha);
}
const [head] = carried.keys();
const npm = await Promise.all(NAMES.map(onNpm));
const latest = (npm[0] ?? []).reduce((a, b) => (newer(b, a) ? b : a), "0.0.0");
// The two framework packages catch up at the newest version only.
const behind = npm.slice(1).some((versions) => versions && !versions.includes(head));
const waiting = [...carried].filter(([v]) => newer(v, latest) || (v === head && behind)).slice(0, LIMIT).reverse();

if (list || !waiting.length) {
  console.log(waiting.length ? waiting.map(([v, sha]) => `${v} ${sha}`).join("\n") : `npm has ${latest}, the newest on main`);
  process.exit(0);
}

const run = (cwd, command, ...args) => execFileSync(command, args, { cwd, stdio: "inherit" });
const packed = [];
for (const [version, sha] of waiting) {
  const dir = resolve(out, version);
  const tree = join(mkdtempSync(join(tmpdir(), "release-")), version);
  console.log(`\nPacking ${version} from ${sha.slice(0, 7)}`);
  try {
    mkdirSync(dir, { recursive: true });
    git("worktree", "add", "--detach", tree, sha);
    run(tree, "npm", "ci");
    for (const at of PACKAGES) run(join(tree, at), "npm", "pack", "--pack-destination", dir);
    const notes = git("show", `${sha}:CHANGELOG.md`).split(/^## /m).find((part) => part.startsWith(`${version} `));
    writeFileSync(join(dir, "notes.md"), notes ? `${notes.split("\n").slice(1).join("\n").trim()}\n` : "");
    writeFileSync(join(dir, "sha"), sha);
    packed.push(version);
  } catch (error) {
    // An older version that no longer builds must not hold back the ones after it.
    if (version === head) throw error;
    console.log(`::warning::${version} could not be packed and is skipped: ${error.message}`);
  }
}
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `versions=${packed.join(" ")}\n`);
console.log(`\nPacked ${packed.join(", ")}`);
