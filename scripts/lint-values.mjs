// Fails when the system is bypassed:
// 1. a raw px, color or duration in a stylesheet (every value is a token)
// 2. a query width that is not a breakpoint token
// 3. a token with no rule in the styles (a new space, type size or control size must reach its component)
// 4. motion outside the rules: something that grows or shrinks, a transition on everything, an easing that is not a token
// 5. a class name or style on a docs page (pages are built from components only)
// 6. a rule that trims its text box and hides what spills up or down
// 6b. a rule that cuts words with an ellipsis and does not say how their tails are kept
// 7. a :has() above an element with no class or attribute, which makes every such element on the page slow to change
// 8. a :has() straight before ::first-letter, with a class or without, which makes every change on the page slow
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import * as t from "../packages/pages/src/tokens.ts";
import { rawValues } from "../packages/pages/bin/lint.mjs";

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
      ...rawValues,
      [/(^|[\s;{])scale\s*:|scale\(/, "motion that grows or shrinks"],
      [/transition(-property)?\s*:\s*all\b/, "transition on everything"],
      [/\b(ease|ease-in|ease-out|ease-in-out|linear)\b(?![-\w])|cubic-bezier\(/, "easing that is not a token"],
      [/(^|[\s,(])(html|body|:root)(\[[^\]]*\])?:has\(/, "a :has() on the root, checked again on every change anywhere in the page"],
    ]) {
      if (re.test(body)) problems.push(`${file.replace(root, "")}:${i + 1} ${what}: ${line.trim().slice(0, 90)}`);
    }
  });
}
// A rule that trims its text box and also hides what spills up or down: trimmed letters (a bracket, a descender) always
// spill, so the pair cuts them. Clip sideways only (overflow-x: clip) when something must open from no width.
for (const file of css) {
  const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const trims = /text-box(-trim)?\s*:\s*trim/.test(body);
    const cuts = /(^|[;\s])overflow\s*:\s*(hidden|clip)/.test(body) || /overflow-y\s*:\s*(hidden|clip)/.test(body);
    if (trims && cuts) problems.push(`${file.replace(root, "")} trims its text and hides overflow up and down, which cuts letters: ${selector.trim().slice(0, 80)}`);
  }
}
// A rule that asks :has() of something above what it styles, where what it styles has no class or attribute of its own (`> *`,
// `th`, `:not(dialog)`): the browser looks at every such element again each time words change anywhere, tens of
// milliseconds a change on a long page. Say it as an attribute on the parent, or give what it styles a class.
/** The parts of a selector between separators that stand outside its brackets. */
const partsOf = (selector, separators) => {
  const parts = [""];
  let depth = 0;
  for (const letter of selector) {
    if ("([".includes(letter)) depth++;
    if (")]".includes(letter)) depth--;
    if (!depth && separators.includes(letter)) parts.push("");
    else parts[parts.length - 1] += letter;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
};
// A rule that cuts words with an ellipsis says how the tails of its letters are kept, since the trim that leaves them outside
// its box can come from any other rule: room for the ink that its margins take back, its own padding, or a whole line box. The
// lines in base.css that are centered on their capitals have that room from there.
const centered = partsOf(readFileSync(join(root, "packages/pages/src/styles/base.css"), "utf8").split("@supports (text-box: trim-both cap alphabetic) {\n:is(")[1].split("\n):not(:empty)")[0], ",");
const lastClass = (selector) => (selector.replace(/:not\([^()]*\)/g, "").match(/\.interspan-[\w-]+/g) ?? []).pop();
/** Whether this selector, or the last class in it, is one of those lines. */
const isCentered = (selector) => centered.some((line) => line === selector || (!/[>\s]\w+$/.test(line) && lastClass(line) === lastClass(selector)));
for (const file of styles) {
  const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selector, body] of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/text-overflow\s*:\s*ellipsis|line-clamp\s*:/.test(body) || !/overflow(-x)?\s*:\s*(hidden|clip)/.test(body)) continue;
    if (/text-box\s*:\s*none|padding(-block)?\s*:\s*(?!0)/.test(body)) continue;
    if (!partsOf(selector.replace(/^[\s\S]*:is\(([^()]*)\)\s*$/, "$1"), ",").every(isCentered)) problems.push(`${file.replace(root, "")} cuts words with an ellipsis and not how their tails are kept (--interspan-size-ink): ${selector.trim().replace(/\s+/g, " ").slice(0, 120)}`);
  }
}
/** What a compound asks an element to be, without what :not() and :has() say. */
const named = (compound) => {
  let out = compound;
  for (let was; was !== out; ) {
    was = out;
    out = out.replace(/:(not|has)\((?:[^()]|\([^()]*\))*\)/g, "");
  }
  return out;
};
for (const file of css) {
  const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, selectors] of text.matchAll(/([^{};]+)\{/g)) {
    if (selectors.trim().startsWith("@")) continue;
    for (const selector of partsOf(selectors, ",")) {
      const compounds = partsOf(selector, " \n>+~");
      const last = compounds.pop() ?? "";
      if (/:has\([\s\S]*::first-(letter|line)/.test(last)) {
        problems.push(`${file.replace(root, "")} a :has() before ::first-letter, half the page's styles again at every change: ${selector.replace(/\s+/g, " ").slice(0, 120)}`);
        continue;
      }
      if (!compounds.some((compound) => compound.includes(":has(")) || /[.#[]/.test(named(last))) continue;
      problems.push(`${file.replace(root, "")} a :has() above an element with no class or attribute, slow on a long page: ${selector.replace(/\s+/g, " ").slice(0, 120)}`);
    }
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
