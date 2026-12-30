// `npx interspan add` copies every item with everything it imports, where it was told to, and stops at what it doesn't know.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const { items, target } = JSON.parse(readFileSync(join(root, "packages/pages/registry.json"), "utf8"));
const work = mkdtempSync(join(tmpdir(), "interspan-add-"));
const add = (...args) => spawnSync(process.execPath, [join(root, "packages/pages/bin/interspan.mjs"), "add", ...args, "--no-install"], { cwd: work, encoding: "utf8" });

/** Every relative import in a folder that has no file behind it. */
function broken(folder) {
  const files = readdirSync(folder, { recursive: true }).filter((f) => /\.tsx?$/.test(f));
  return files.flatMap((file) =>
    [...readFileSync(join(folder, file), "utf8").matchAll(/from "(\.\.?\/[^"]+)"/g)]
      .map(([, to]) => join(folder, dirname(file), to))
      .filter((to) => !["", ".ts", ".tsx"].some((end) => existsSync(to + end)))
      .map((to) => `${file} imports ${to}`),
  );
}

try {
  for (const name of Object.keys(items)) {
    const run = add(name, `--dir=each/${name}`);
    assert.equal(run.status, 0, `add ${name}: ${run.stderr}`);
    assert.deepEqual(broken(join(work, "each", name)), [], `add ${name}`);
  }
  assert.equal(add("--all").status, 0, "add --all");
  assert.deepEqual(broken(join(work, target)), [], "add --all");

  const edited = join(work, target, "text.tsx");
  writeFileSync(edited, "// Edited\n");
  for (const args of [["text"], ["text", "--dir=ui", "--overwrite"], ["text", "--dir", "ui", "--overwrite"]]) assert.equal(add(...args).status, 0);
  assert.equal(readFileSync(edited, "utf8"), "// Edited\n", "a file someone edited is kept");
  assert.ok(existsSync(join(work, "ui/text.tsx")), "--dir=path and --dir path both choose the folder");

  for (const args of [["text", "--dir"], ["text", "--dirs=x"], ["constructor"], ["nothing"]]) {
    const run = add(...args);
    assert.equal(run.status, 1, `add ${args.join(" ")} stops`);
    assert.doesNotMatch(run.stderr, /\n\s+at /, `add ${args.join(" ")} says why in words`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(`check-add-cli: ${Object.keys(items).length} items copy whole, and unknown names and options stop`);
