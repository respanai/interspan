// Fails where Interspan's own text joins words by a dot or a bar, in a component, an example, a block or a docs page.
import { join } from "node:path";
import { lint } from "../packages/pages/bin/lint.mjs";

const root = join(import.meta.dirname, "..");
const problems = lint(["packages/pages/src", "packages/solid/src", "site/app", "site/blocks", "site/components", "site/craft", "site/examples", "site/pieces"], {
  cwd: root,
  values: false,
  words: true,
}).filter((p) => p.what.startsWith("joins"));
for (const p of problems) console.error(`${p.file}:${p.line} ${p.what}: ${p.text}`);
if (problems.length) process.exit(1);
console.log("lint-words: no words joined by a separator");
