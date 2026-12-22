// `npx interspan lint` finds each way an app's stylesheet restyles a component, and passes a stylesheet that only lays
// out its own parts with tokens, or gives the whole app a theme.
import assert from "node:assert/strict";
import { lintSource, lintStylesheet } from "../packages/pages/bin/lint.mjs";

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
console.log("check-lint-cli: interspan lint finds every restyle");
