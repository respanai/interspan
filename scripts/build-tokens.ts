import { writeFileSync } from "node:fs";
import * as t from "../packages/paper/src/tokens.ts";

const px = (n: number) => (n === 0 ? "0" : `${n}px`);
const typeVars = (key: "desk" | "phone") =>
  Object.entries(t.type)
    .map(([name, s]) => {
      const [sz, lh] = s[key];
      return `  --paper-type-${name}: ${s.weight} ${px(sz)}/${px(lh)} var(--paper-${"mono" in s ? "mono" : "sans"});`;
    })
    .join("\n");
const layoutVars = (l: { margin: number; gutter: number; section: number }) =>
  `  --paper-margin: ${px(l.margin)};\n  --paper-gutter: ${px(l.gutter)};\n  --paper-section: ${px(l.section)};`;

const css = `/* Generated from tokens.ts by scripts/build-tokens.ts. Do not edit. */
:root {
${Object.entries(t.color).map(([k, v]) => `  --paper-${k}: ${v.value};`).join("\n")}

  --paper-sans: ${t.font.sans};
  --paper-mono: ${t.font.mono};
  --paper-regular: ${t.weight.regular};
  --paper-strong: ${t.weight.strong};

${t.space.map((n) => `  --paper-space-${n}: ${px(n)};`).join("\n")}

${typeVars("desk")}
${Object.entries(t.type).map(([name, s]) => `  --paper-tracking-${name}: ${s.tracking}em;`).join("\n")}

${Object.entries(t.control).map(([k, c]) => `  --paper-control-${k}: ${px(c.height)};\n  --paper-control-${k}-pad: ${px(c.pad)};`).join("\n")}
${Object.entries(t.size).map(([k, v]) => `  --paper-${k}: ${px(v.value)};`).join("\n")}

${Object.entries(t.opacity).map(([k, v]) => `  --paper-${k}: ${v.value};`).join("\n")}
${Object.entries(t.motion).map(([k, v]) => `  --paper-${k}: ${v.value}ms;`).join("\n")}

  --paper-columns: ${t.columns};
${layoutVars(t.layout.desk)}
}
@media (max-width: ${t.breakpoint.desk - 1}px) {
  :root {
${layoutVars(t.layout.tablet).replace(/^/gm, "  ")}
  }
}
@media (max-width: ${t.breakpoint.phone - 1}px) {
  :root {
${typeVars("phone").replace(/^/gm, "  ")}
${layoutVars(t.layout.phone).replace(/^/gm, "  ")}
  }
}
`;
writeFileSync(new URL("../packages/paper/src/tokens.css", import.meta.url), css);
console.log("tokens.css written");
