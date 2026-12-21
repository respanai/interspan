// interspan lint: strict styling, for apps that opt in by running it (Respan's own apps run it in their build).
// Interspan components take no class name and no style, so a stylesheet is the one way round them. This finds every
// place an app's stylesheets restyle them, so a component looks the same in every app that uses it:
//
// 1. a selector that names an Interspan class (.interspan-button, :global(.interspan-field))
// 2. a selector that styles an element Interspan components draw (button, input, td, label, …)
// 3. a declaration that sets an Interspan variable (--interspan-control-padding: …)
// 4. a raw px, rem, color or duration (every value is a token)
//
// Nothing runs unless an app calls it, so it never blocks anyone else who uses the package.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

/** Values written outside the tokens. Interspan's own build checks its stylesheets with the same list. */
export const rawValues = [
  [/(?<![\w-])\d*\.?\d+px/, "raw px"],
  [/(?<![\w-])\d*\.?\d+rem\b/, "raw rem"],
  [/#[0-9a-fA-F]{3,8}\b/, "raw color"],
  [/\b(rgba?|hsla?|oklch)\(/, "raw color"],
  [/(?<![\w-])\d*\.?\d+m?s\b/, "raw duration"],
];

const ELEMENTS = ["button", "input", "select", "textarea", "label", "table", "thead", "tbody", "tfoot", "tr", "th", "td", "dialog"];
const element = new RegExp(`(^|[\\s>+~,(])(${ELEMENTS.join("|")})(?=$|[\\s>+~,.:#\\[)])`);
const SKIP = new Set(["node_modules", ".next", ".git", ".vercel", ".turbo", "out", "dist", "build", "coverage"]);

const walk = (path) => {
  if (!statSync(path).isDirectory()) return [path];
  return readdirSync(path).flatMap((f) => (SKIP.has(f) ? [] : walk(join(path, f))));
};

/** Comments blanked to spaces, so every line and column stays where it was. */
const uncomment = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));

/** Every problem in one stylesheet, as { line, what, text }. */
export function lintStylesheet(source) {
  const text = uncomment(source);
  const lineAt = (i) => text.slice(0, i).split("\n").length;
  const problems = [];
  for (const m of text.matchAll(/([^{};]+)\{/g)) {
    const selector = m[1].trim().replace(/\s+/g, " ");
    if (!selector || selector.startsWith("@")) continue;
    const line = lineAt(m.index + m[0].length - m[1].trimStart().length - 1);
    if (/\.interspan(-|(?![\w-]))/.test(selector)) problems.push({ line, what: "restyles an Interspan component", text: selector });
    else if (element.test(selector)) problems.push({ line, what: "styles an element Interspan draws", text: selector });
  }
  text.split("\n").forEach((code, i) => {
    const line = i + 1;
    const body = code.replace(/@(media|container)[^{]*\{/, "");
    for (const v of body.matchAll(/(^|[;{\s])(--interspan-[\w-]+)\s*:/g)) problems.push({ line, what: "sets an Interspan variable", text: v[2] });
    for (const [re, what] of rawValues) if (re.test(body)) problems.push({ line, what, text: code.trim() });
  });
  return problems.sort((a, b) => a.line - b.line);
}

/** Lints every stylesheet under the paths. Skips copied Interspan source (`npx interspan add`), which is Interspan's own. */
export function lint(paths, { cwd = process.cwd(), vendored = "components/interspan" } = {}) {
  const files = paths
    .flatMap((p) => walk(join(cwd, p)))
    .filter((f) => /\.(css|scss|sass|less)$/.test(f))
    .filter((f) => !relative(cwd, f).split("\\").join("/").startsWith(`${vendored}/`));
  return files.flatMap((file) => lintStylesheet(readFileSync(file, "utf8")).map((p) => ({ file: relative(cwd, file), ...p })));
}

/** The command: prints each problem and returns 1 when there is one. */
export function run(args, options) {
  const paths = args.filter((a) => !a.startsWith("--"));
  const problems = lint(paths.length ? paths : ["."], options);
  if (!problems.length) {
    console.log("interspan lint: nothing restyles Interspan");
    return 0;
  }
  const width = Math.max(...problems.map((p) => `${p.file}:${p.line}`.length));
  for (const p of problems) console.error(`${`${p.file}:${p.line}`.padEnd(width)}  ${p.what}: ${p.text.slice(0, 90)}`);
  console.error(`\n${problems.length} ${problems.length === 1 ? "place restyles" : "places restyle"} Interspan. Use a component's props, or add the prop to Interspan.`);
  return 1;
}
