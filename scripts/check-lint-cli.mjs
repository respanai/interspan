// `npx interspan lint` finds each way an app's stylesheet restyles a component, and passes a stylesheet that only lays
// out its own parts with tokens, or gives the whole app a theme.
import assert from "node:assert/strict";
import { lintSource, lintStylesheet, lintWords } from "../packages/pages/bin/lint.mjs";

const found = (css) => lintStylesheet(css).map((p) => `${p.line} ${p.what}`);

assert.deepEqual(
  found(`.form :global(.interspan-button) {
  min-inline-size: var(--interspan-space-64);
}
.members td:first-child,
.profile button[data-variant="secondary"] {
  overflow-wrap: anywhere;
}
.theme {
  --interspan-segmented-inset: 0px;
  max-inline-size: 24rem;
  color: #fff;
  transition: opacity 200ms;
}`),
  [
    "1 restyles an Interspan component",
    "4 styles an element Interspan draws",
    "9 sets an Interspan variable",
    "9 raw px",
    "10 raw rem",
    "11 raw color",
    "12 raw duration",
  ],
);
assert.deepEqual(
  found(`/* A comment may name .interspan-button, button and 12px. */
.list {
  display: grid;
  gap: var(--interspan-space-16);
  max-inline-size: var(--interspan-size-measure);
}
.buttonRow > .item:hover {
  color: var(--interspan-color-text);
}
@media (max-width: 639px) {
  .list { gap: var(--interspan-space-8); }
}`),
  [],
);
const theme = `:root.dark:is([data-theme="night"], [data-theme="dusk"]),
:root[data-theme="night"] .interspan {
  --interspan-color-bg: var(--night);
}`;
assert.deepEqual(found(theme), []);
assert.deepEqual(found(theme.replace(" .interspan {", " .interspan-page {")), ["1 restyles an Interspan component", "3 sets an Interspan variable"]);
assert.deepEqual(found(theme.replace("-color-bg", "-heading-gap")).length, 2);
assert.deepEqual(found(`.list { gap: 0 !important; }
@media (prefers-reduced-motion: reduce) { .list { transition: none !important; } }`), ["1 beats Interspan with !important"]);
assert.deepEqual(lintStylesheet(".list { gap: 4px; }", { values: false }), []);

const inSource = (code) => lintSource(code).map((p) => p.what);
assert.deepEqual(inSource('<nav className="interspan-table-paging" />'), ["borrows an Interspan class"]);
assert.deepEqual(inSource('<nav className={cn("flex", isOpen && "interspan-menu")} />'), ["borrows an Interspan class"]);
assert.deepEqual(inSource('<div className="max-sm:[&_.interspan-field]:p-0" />'), ["reaches into an Interspan component"]);
assert.deepEqual(inSource('<div className="[&_tbody_td>span]:sticky [&>button]:h-8" />'), ["reaches an element Interspan draws", "reaches an element Interspan draws"]);
assert.deepEqual(inSource('<div style={{ "--interspan-heading-gap": 0 }} className="[--interspan-gap:0]" />'), ["sets an Interspan variable", "sets an Interspan variable"]);
assert.deepEqual(inSource('<html className="interspan antialiased"><div className="gap-(--interspan-space-16) [&>*]:min-w-0 not-has-[.interspan-tabs-list]:border-b [font:var(--interspan-font-label)]" /></html>'), []);

const joined = (code) => lintWords(code).map((p) => p.line);
assert.deepEqual(
  joined(`<Text>Acme · 4 plans</Text>
<Text>{plan.name} · {plan.price}</Text>
<Heading description={\`\${id} · \${machine}\`} />
const line = [name, city].join(" | ");
<Text>Acme | 4 plans</Text>
<Text>{plan.name} | {plan.price}</Text>
<Heading title="Usage | Acme" />
<span aria-hidden="true">·</span>
const meta = { title: \`\${name} | Acme\` };
<Text>
  Dock safety · 4 plans
</Text>`),
  [1, 2, 3, 4, 5, 6, 7, 8, 9, 11],
);
assert.deepEqual(
  joined(`// 48,213 · $1,204.50
/* a · b */
type Size = "small" | "large"; // one | two
const [state, setState] = useState<"idle" | "saving">("idle");
type Reply = { ok: true } | { ok: false; error: string };
export function Row(props: { item: Promise<Item>
  kind: Plan | Trial
  more: { a: string } }) {
const [name, city] = line.split(" · ");
const isJoined = title.includes(" | ") || size === "a | b";
<CodeBlock code="cat log | grep error" />
<CodeBlock code={"a | b"} />
const table = "| Name | Price |";
const shell = "curl -s url | jq";
const pattern = "^(a|b)$";
const union = 'type A = "x" | "y"';
<Text>5·10³ and col·lecció, ···· 4242</Text>
<a href="https://acme.dev/a|b">Read</a>
const mask = open || closed | flags;
// interspan-lint-ok: the file's own name
<Text>Report | final.pdf</Text>`),
  [],
);
console.log("check-lint-cli: interspan lint finds every restyle");
