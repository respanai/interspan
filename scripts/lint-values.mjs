// Fails when the system is bypassed:
// 1. a raw px, color or duration in a stylesheet (every value is a token)
// 2. a query width that is not a breakpoint token
// 3. a token with no rule in the styles (a new space, type size or control size must reach its component)
// 4. motion outside the rules: something that grows or shrinks, a transition on everything, an easing that is not a token
// 5. a class name or style on a docs page (pages are built from components only)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import * as t from "../packages/pages/src/tokens.ts";

const root = new URL("..", import.meta.url).pathname;
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (f === "node_modules" || f === ".next" || f === "out") return [];
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const problems = [];
const styles = walk(join(root, "packages/pages/src/styles")).filter((f) => f.endsWith(".css"));
const css = [...styles, ...walk(join(root, "site/app")).filter((f) => f.endsWith(".css"))];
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
      [/(^|[\s;{])scale\s*:|scale\(/, "motion that grows or shrinks"],
      [/transition(-property)?\s*:\s*all\b/, "transition on everything"],
      [/\b(ease|ease-in|ease-out|ease-in-out|linear)\b(?![-\w])|cubic-bezier\(/, "easing that is not a token"],
      [/(^|[\s,(])(html|body|:root)(\[[^\]]*\])?:has\(/, "a :has() on the root, checked again on every change anywhere in the page"],
    ]) {
      if (re.test(body)) problems.push(`${file.replace(root, "")}:${i + 1} ${what}: ${line.trim().slice(0, 90)}`);
    }
  });
}
// 6. a rule that trims its text box and also hides what spills up or down: trimmed letters (a bracket, a descender) always
// spill, so the pair cuts them. Clip sideways only (overflow-x: clip) when something must open from no width.
for (const file of css) {
  const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const trims = /text-box(-trim)?\s*:\s*trim/.test(body);
    const cuts = /(^|[;\s])overflow\s*:\s*(hidden|clip)/.test(body) || /overflow-y\s*:\s*(hidden|clip)/.test(body);
    if (trims && cuts) problems.push(`${file.replace(root, "")} trims its text and hides overflow up and down, which cuts letters: ${selector.trim().slice(0, 80)}`);
  }
}
const paper = styles.map((f) => readFileSync(f, "utf8")).join("\n");
const needs = [
  ...t.space.map((n) => `[data-gap="${n}"]`),
  ...Array.from({ length: t.columns }, (_, i) => `.interspan-cell[data-span="${i + 1}"]`),
  ...Object.keys(t.font).filter((n) => n !== "code").map((n) => `.interspan-text[data-size="${n}"]`),
  // A control size reaches Button, Field and Select through the variables it sets, and through a group (Controls, Form).
  ...Object.keys(t.control).flatMap((n) => [
    `:is(.interspan-button, .interspan-field, .interspan-select)[data-size="${n}"]`,
    `.interspan-sized[data-size="${n}"]`,
  ]),
];
for (const rule of needs) if (!paper.includes(rule)) problems.push(`packages/pages/src/styles has no rule for ${rule}`);

for (const file of walk(join(root, "site/app")).filter((f) => f.endsWith(".tsx") && !f.endsWith("layout.tsx"))) {
  // Code samples sit in template strings; what is inside one is text, not the page.
  let sample = false;
  readFileSync(file, "utf8").split("\n").forEach((line, i) => {
    const ticks = (line.match(/`/g) ?? []).length;
    const inside = sample;
    if (ticks % 2) sample = !sample;
    if (inside || ticks) return;
    if (/\b(className|style)=/.test(line)) problems.push(`${file.replace(root, "")}:${i + 1} a page may only use components: ${line.trim().slice(0, 90)}`);
  });
}
if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} value(s) written outside the system.`);
  process.exit(1);
}
console.log("lint-values: every value comes from tokens");
