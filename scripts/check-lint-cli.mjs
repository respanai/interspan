// `npx interspan lint` finds each way an app's stylesheet restyles a component, and passes a stylesheet that only lays
// out its own parts with tokens.
import assert from "node:assert/strict";
import { lintStylesheet } from "../packages/pages/bin/lint.mjs";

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
console.log("check-lint-cli: interspan lint finds every restyle");
