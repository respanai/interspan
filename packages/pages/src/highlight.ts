// interspan/highlight: code colored by Shiki (https://shiki.style), apart from the pages entry so a project that colors
// nothing installs nothing. Optional: `npm i shiki`, then pass the result to CodeBlock or CodeGroup in place of a string.
// It runs anywhere (a server component, a build step, the browser) and returns plain data.
import { bundledLanguages, bundledThemes, createHighlighter, type BundledLanguage, type BundledTheme, type Highlighter } from "shiki";
import { createCssVariablesTheme } from "shiki/core";
import type { CodeToken, HighlightedCode } from "./code-types";

export type { HighlightedCode } from "./code-types";

/** A language Shiki knows, or any other name, such as a fence's: one it does not know shows as plain text. */
export type HighlightLanguage = BundledLanguage | "text" | (string & {});

/**
 * "interspan", the default, colors code from the system's own tokens, so it follows the mode and the palette. Any theme from
 * https://shiki.style/themes works too: one name for both modes, or a pair, one per mode.
 */
export type HighlightTheme = "interspan" | BundledTheme | { light: BundledTheme; dark: BundledTheme };

// Every color is a custom property, set in code.css from the tokens.
const INTERSPAN = createCssVariablesTheme({ name: "interspan", variablePrefix: "--interspan-code-", fontStyle: false });
const INK = "var(--interspan-code-foreground)";

let shared: Promise<Highlighter> | undefined;
/** One highlighter for the process; each language and theme loads the first time it is asked for. */
async function highlighterFor(lang: string, themes: BundledTheme[]) {
  const highlighter = await (shared ??= createHighlighter({ themes: [INTERSPAN], langs: [] }));
  const loaded = new Set(highlighter.getLoadedThemes());
  const missing = themes.filter((theme) => !loaded.has(theme));
  if (missing.length) await highlighter.loadTheme(...missing);
  if (lang !== "text" && !highlighter.getLoadedLanguages().includes(lang)) await highlighter.loadLanguage(lang as BundledLanguage);
  return highlighter;
}

/** Joins runs of one color, so a line is as few elements as its colors. */
function join(line: CodeToken[]): CodeToken[] {
  const out: CodeToken[] = [];
  for (const token of line) {
    const last = out[out.length - 1];
    // Spaces take any color: they join the run before them.
    if (last && (last.color === token.color || !token.text.trim())) last.text += token.text;
    else out.push({ ...token });
  }
  return out;
}

const mix = (ink: string, wash: string, share: number) => `color-mix(in oklch, ${ink} ${share}%, ${wash})`;
const palette = (wash: string, ink: string) => ({ wash, ink, muted: mix(ink, wash, 62), line: mix(ink, wash, 14) });
const either = (light: string, dark: string) => (light === dark ? light : `light-dark(${light}, ${dark})`);

/** Colors code. A language it does not know, and "text", come back uncolored, so a fence of any name never fails. */
export async function highlight(code: string, lang: HighlightLanguage, theme: HighlightTheme = "interspan"): Promise<HighlightedCode> {
  const known = (lang in bundledLanguages ? lang : "text") as BundledLanguage | "text";
  const text = code.replace(/\n$/, "");

  if (theme === "interspan") {
    const highlighter = await highlighterFor(known, []);
    const lines = highlighter.codeToTokensBase(text, { lang: known, theme: INTERSPAN });
    return { code: text, lines: lines.map((line) => join(line.map((t) => ({ text: t.content, color: t.color === INK ? undefined : t.color })))) };
  }

  if (typeof theme === "string") {
    if (!(theme in bundledThemes)) throw new Error(`highlight: no theme named ${theme}. See https://shiki.style/themes`);
    const highlighter = await highlighterFor(known, [theme]);
    const { fg, bg } = highlighter.getTheme(theme);
    const lines = highlighter.codeToTokensBase(text, { lang: known, theme });
    return {
      code: text,
      lines: lines.map((line) => join(line.map((t) => ({ text: t.content, color: !t.color || t.color.toLowerCase() === fg.toLowerCase() ? undefined : t.color })))),
      colors: palette(bg, fg),
    };
  }

  const highlighter = await highlighterFor(known, [theme.light, theme.dark]);
  const light = highlighter.getTheme(theme.light);
  const dark = highlighter.getTheme(theme.dark);
  const lines = highlighter.codeToTokensWithThemes(text, { lang: known, themes: { light: theme.light, dark: theme.dark } });
  const lightPalette = palette(light.bg, light.fg);
  const darkPalette = palette(dark.bg, dark.fg);
  return {
    code: text,
    lines: lines.map((line) =>
      join(
        line.map((t) => {
          const l = t.variants.light?.color ?? light.fg;
          const d = t.variants.dark?.color ?? dark.fg;
          const plain = l.toLowerCase() === light.fg.toLowerCase() && d.toLowerCase() === dark.fg.toLowerCase();
          return { text: t.content, color: plain ? undefined : either(l, d) };
        }),
      ),
    ),
    colors: {
      wash: either(lightPalette.wash, darkPalette.wash),
      ink: either(lightPalette.ink, darkPalette.ink),
      muted: either(lightPalette.muted, darkPalette.muted),
      line: either(lightPalette.line, darkPalette.line),
    },
  };
}
