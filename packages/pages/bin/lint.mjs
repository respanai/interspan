// interspan lint: strict styling, for apps that opt in by running it (Respan's own apps run it in their build).
// Interspan components take no class name and no style, so an app can only get round them from outside: a stylesheet, or a
// class on something around them. This finds every such place, so a component looks the same in every app that uses it.
//
// In a stylesheet:
//
// 1. a selector that names an Interspan class (.interspan-button, :global(.interspan-field))
// 2. a selector that styles an element Interspan components draw (button, input, td, label, …)
// 3. a declaration that sets an Interspan variable (--interspan-control-padding: …)
// 4. !important, which beats Interspan from any layer (allowed for reduced motion and forced colors)
// 5. a raw px, rem, color or duration (every value is a token); --overrides leaves these out
//
// In a component's source:
//
// 1. an Interspan class borrowed for the app's own element (className="interspan-table-paging")
// 2. a class that reaches into a component ([&_button]:h-8, [&_.interspan-field]:p-0)
// 3. an Interspan variable set in a style or a class
//
// A theme is not a restyle: a rule for the whole app under [data-theme] may set --interspan-color-* and nothing else.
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

/** One selector for the whole app under a named theme: :root[data-theme="night"], or every surface in it (… .interspan). */
const themed = /^(:root|html|\.[\w-]+|\[[^\]]+\]|:is\([^()]*\))*\[data-theme(:is\([^()]*\)|[^\s>+~])*( \.interspan)?$/;
const isTheme = (selector, body) =>
  selector.split(/,(?![^(]*\))/).every((one) => themed.test(one.trim().replace(/^(.*):is\((\[data-theme[^()]*)\)/, "$1$2").replace(/,\s*/g, ""))) &&
  body.split(";").every((line) => !line.trim() || /^--interspan-color-[\w-]+\s*:/.test(line.trim()));

/** Where !important is right: the reader's own settings, which nothing should beat. */
const settings = /@media[^{]*(prefers-reduced-motion|forced-colors)[^{]*\{/g;
const settingRanges = (text) =>
  [...text.matchAll(settings)].map((m) => {
    let depth = 1;
    let end = m.index + m[0].length;
    for (; end < text.length && depth; end++) depth += text[end] === "{" ? 1 : text[end] === "}" ? -1 : 0;
    return [m.index, end];
  });

/** Every problem in one stylesheet, as { line, what, text }. `values: false` leaves out the raw values. */
export function lintStylesheet(source, { values = true } = {}) {
  const text = uncomment(source);
  const lineAt = (i) => text.slice(0, i).split("\n").length;
  const problems = [];
  const themes = [];
  for (const m of text.matchAll(/([^{};]+)\{/g)) {
    const selector = m[1].trim().replace(/\s+/g, " ");
    if (!selector || selector.startsWith("@")) continue;
    const line = lineAt(m.index + m[0].length - m[1].trimStart().length - 1);
    const start = m.index + m[0].length;
    const end = text.indexOf("}", start);
    if (isTheme(selector, text.slice(start, end))) {
      themes.push([line, lineAt(end)]);
      continue;
    }
    if (/\.interspan(-|(?![\w-]))/.test(selector)) problems.push({ line, what: "restyles an Interspan component", text: selector });
    else if (element.test(selector)) problems.push({ line, what: "styles an element Interspan draws", text: selector });
  }
  const allowed = settingRanges(text);
  for (const m of text.matchAll(/!\s*important/g)) {
    if (!allowed.some(([from, to]) => m.index > from && m.index < to)) problems.push({ line: lineAt(m.index), what: "beats Interspan with !important", text: text.split("\n")[lineAt(m.index) - 1].trim() });
  }
  text.split("\n").forEach((code, i) => {
    const line = i + 1;
    if (themes.some(([from, to]) => line >= from && line <= to)) return;
    const body = code.replace(/@(media|container)[^{]*\{/, "");
    for (const v of body.matchAll(/(^|[;{\s])(--interspan-[\w-]+)\s*:/g)) problems.push({ line, what: "sets an Interspan variable", text: v[2] });
    if (values) for (const [re, what] of rawValues) if (re.test(body)) problems.push({ line, what, text: code.trim() });
  });
  return problems.sort((a, b) => a.line - b.line);
}

const SOURCE = [
  // The root element carries `interspan` itself, which draws nothing; a part's class is the component's own.
  [/\bclass(?:Name)?=(?:"[^"]*|'[^']*|\{[^}\n]*?["'`][^"'`\n]*?)(?<![\w.-])interspan-[a-z][\w-]*/g, "borrows an Interspan class"],
  [/(?:\[&[^\]\s"'`]*\.interspan-(?:[^\[\]\s"'`]|\[[^\]\s]*\])*\]):/g, "reaches into an Interspan component"],
  [new RegExp(`\\[&(?:[^\\[\\]\\s"'\`]|\\[[^\\]\\s]*\\])*?[_>(,](?:${ELEMENTS.join("|")})(?=[\\]_>+~,.:#\\[)])(?:[^\\[\\]\\s"'\`]|\\[[^\\]\\s]*\\])*\\]:`, "g"), "reaches an element Interspan draws"],
  [/["'`[](--interspan-[\w-]+)["'`]?\]?\s*:/g, "sets an Interspan variable"],
];

/** Every problem in one component's source, as { line, what, text }. */
export function lintSource(source) {
  const text = uncomment(source);
  return SOURCE.flatMap(([re, what]) => [...text.matchAll(re)].map((m) => ({ line: text.slice(0, m.index).split("\n").length, what, text: m[0].trim() }))).sort((a, b) => a.line - b.line);
}

/** Lints every stylesheet and component under the paths. Skips copied Interspan source (`npx interspan add`), which is Interspan's own. */
export function lint(paths, { cwd = process.cwd(), vendored = "components/interspan", values = true } = {}) {
  const files = paths
    .flatMap((p) => walk(join(cwd, p)))
    .filter((f) => /\.(css|scss|sass|less|tsx|jsx)$/.test(f))
    .filter((f) => !relative(cwd, f).split("\\").join("/").startsWith(`${vendored}/`));
  const check = (file) => (/x$/.test(file) ? lintSource(readFileSync(file, "utf8")) : lintStylesheet(readFileSync(file, "utf8"), { values }));
  return files.flatMap((file) => check(file).map((p) => ({ file: relative(cwd, file), ...p })));
}

/** The command: prints each problem and returns 1 when there is one. */
export function run(args, options) {
  const paths = args.filter((a) => !a.startsWith("--"));
  const problems = lint(paths.length ? paths : ["."], { values: !args.includes("--overrides"), ...options });
  if (!problems.length) {
    console.log("interspan lint: nothing restyles Interspan");
    return 0;
  }
  const width = Math.max(...problems.map((p) => `${p.file}:${p.line}`.length));
  for (const p of problems) console.error(`${`${p.file}:${p.line}`.padEnd(width)}  ${p.what}: ${p.text.slice(0, 90)}`);
  console.error(`\n${problems.length} ${problems.length === 1 ? "place restyles" : "places restyle"} Interspan. Use a component's props, or add the prop to Interspan.`);
  return 1;
}
