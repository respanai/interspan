// Fails when a value is written outside tokens.mjs:
// a raw px, color or duration in any stylesheet, or a class name or style on a docs page.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (f === "node_modules" || f === ".next" || f === "out") return [];
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const problems = [];
const css = [join(root, "packages/paper/src/paper.css"), ...walk(join(root, "site/app")).filter((f) => f.endsWith(".css"))];
for (const file of css) {
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    const code = line.replace(/\/\*.*?\*\//g, "");
    if (/^\s*(\/\*|\*)/.test(line)) return;
    const body = code.replace(/@(media|container)[^{]*\{/, "");
    for (const [re, what] of [
      [/(?<![\w-])\d*\.?\d+px/, "raw px"],
      [/#[0-9a-fA-F]{3,8}\b/, "raw color"],
      [/\b(rgba?|hsla?|oklch)\(/, "raw color"],
      [/(?<![\w-])\d*\.?\d+m?s\b/, "raw duration"],
      [/(?<![\w-])\d*\.?\d+rem\b/, "raw rem"],
    ]) {
      if (re.test(body)) problems.push(`${file.replace(root, "")}:${i + 1} ${what}: ${line.trim().slice(0, 90)}`);
    }
  });
}
for (const file of walk(join(root, "site/app")).filter((f) => f.endsWith(".tsx") && !f.endsWith("layout.tsx"))) {
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    if (/\b(className|style)=/.test(line)) problems.push(`${file.replace(root, "")}:${i + 1} a page may only use components: ${line.trim().slice(0, 90)}`);
  });
}
if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} value(s) written outside the system.`);
  process.exit(1);
}
console.log("lint-values: every value comes from tokens");
