import { readFileSync } from "node:fs";
import { join } from "node:path";

/** Every value /create may change, read from the built tokens so the page can never drift from the library. */
export type CreateTokens = {
  /** Each color's value in light and in dark, by name without the prefix: "bg", "bg-inverse"… */
  light: Record<string, string>;
  dark: Record<string, string>;
  /** Everything made of the unit, as declared in the fluid block: re-declared on the preview so a new unit reaches it. */
  unit: Record<string, string>;
};

const declarations = (block: string) =>
  Object.fromEntries([...block.matchAll(/(--interspan-[\w-]+):\s*([^;]+);/g)].map((m) => [m[1] as string, (m[2] as string).trim()]));

const blockAfter = (css: string, selector: string) => {
  const start = css.indexOf(selector);
  if (start < 0) throw new Error(`tokens.css has no ${selector}`);
  const open = css.indexOf("{", start);
  return css.slice(open + 1, css.indexOf("}", open));
};

const colors = (all: Record<string, string>) =>
  Object.fromEntries(Object.entries(all).filter(([k]) => k.startsWith("--interspan-color-")).map(([k, v]) => [k.slice("--interspan-color-".length), v]));

export function readCreateTokens(): CreateTokens {
  const css = readFileSync(join(process.cwd(), "..", "packages", "pages", "src", "tokens.css"), "utf8");
  const fluid = declarations(blockAfter(css, "[data-interspan-fluid] {"));
  return {
    light: colors(declarations(blockAfter(css, ":root {"))),
    dark: colors(declarations(blockAfter(css, '.interspan[data-mode="dark"],'))),
    unit: Object.fromEntries(Object.entries(fluid).filter(([k, v]) => k !== "--interspan-unit" && !k.startsWith("--interspan-font-") && v.includes("var(--interspan-unit)"))),
  };
}
