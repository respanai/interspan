/** Marks whose brand color is more than one color: the shape, what is painted in it, and what stands on it. */

/** The providers ProviderLogo draws. */
export type ProviderName = "claude-code" | "codex" | "antigravity" | "openai" | "anthropic" | "google" | "mistral" | "meta" | "deepseek" | "xai" | "vercel";

/** An agent's logo stands in its own colors, a model company's in the color of the text: where both name a row, the color says which works. */
export const isAgent = (name: ProviderName) => name === "claude-code" || name === "codex" || name === "antigravity";

/** Light over the shape: a color at its center that is gone at its edge. Opacity at the center, a third and two thirds out. */
type Glow = { at: string; color: string; opacity: readonly [number, number, number] };

export type ProviderArt = {
  viewBox: string;
  outline: string;
  /** One color all over, or from top to bottom. */
  ground: string | { from: number; to: number; colors: readonly string[] };
  glows?: readonly Glow[];
  /** Drawn on it in white, in both modes. */
  marks?: string;
};

export const PROVIDER_ART: Partial<Record<string, ProviderArt>> = {
  // As big as its one-color mark. The brand sets it on a white tile; here it stands alone.
  codex: {
    viewBox: "1.275 1.275 21.45 21.45",
    outline: "M9.064 3.344a4.578 4.578 0 012.285-.312c1 .115 1.891.54 2.673 1.275.01.01.024.017.037.021a.09.09 0 00.043 0 4.55 4.55 0 013.046.275l.047.022.116.057a4.581 4.581 0 012.188 2.399c.209.51.313 1.041.315 1.595a4.24 4.24 0 01-.134 1.223.123.123 0 00.03.115c.594.607.988 1.33 1.183 2.17.289 1.425-.007 2.71-.887 3.854l-.136.166a4.548 4.548 0 01-2.201 1.388.123.123 0 00-.081.076c-.191.551-.383 1.023-.74 1.494-.9 1.187-2.222 1.846-3.711 1.838-1.187-.006-2.239-.44-3.157-1.302a.107.107 0 00-.105-.024c-.388.125-.78.143-1.204.138a4.441 4.441 0 01-1.945-.466 4.544 4.544 0 01-1.61-1.335c-.152-.202-.303-.392-.414-.617a5.81 5.81 0 01-.37-.961 4.582 4.582 0 01-.014-2.298.124.124 0 00.006-.056.085.085 0 00-.027-.048 4.467 4.467 0 01-1.034-1.651 3.896 3.896 0 01-.251-1.192 5.189 5.189 0 01.141-1.6c.337-1.112.982-1.985 1.933-2.618.212-.141.413-.251.601-.33.215-.089.43-.164.646-.227a.098.098 0 00.065-.066 4.51 4.51 0 01.829-1.615 4.535 4.535 0 011.837-1.388z",
    ground: { from: 3, to: 21, colors: ["#b1a7ff", "#7a9dff", "#3941ff"] },
    marks: "M12.546 13.909a.637.637 0 000 1.272h3.636a.637.637 0 100-1.272h-3.636zM8.462 9.23a.637.637 0 00-1.106.631l1.272 2.224-1.266 2.136a.636.636 0 101.095.649l1.454-2.455a.636.636 0 00.005-.64L8.462 9.23z",
  },
  // https://antigravity.google/press. The brand file blurs eleven shapes, too slow for a list of logos. These four glows
  // paint the same colors, within 7% of any one.
  antigravity: {
    viewBox: "12.889 13.189 153.623 153.623",
    outline: "M144.248 149.062c7.5 5.626 18.75 1.876 8.437-8.437-30.937-30-24.375-112.5-62.812-112.5-38.438 0-31.875 82.5-62.813 112.5-11.25 11.25.938 14.063 8.438 8.437 29.062-19.687 27.187-54.375 54.375-54.375s25.312 34.688 54.375 54.375",
    ground: "#448fff",
    glows: [
      { at: "translate(-1.59 106.04) rotate(53.22) scale(60.62 153.48)", color: "#16ab91", opacity: [0.01, 0.8, 0.2] },
      { at: "translate(96.2 25.64) rotate(61.26) scale(50.17 167.85)", color: "#dce800", opacity: [1, 0.51, 0.17] },
      { at: "translate(111.4 42.77) rotate(-38.11) scale(41.17 104.38)", color: "#ff5b44", opacity: [1, 0.67, 0.21] },
      { at: "translate(12.69 160.32) rotate(24.76) scale(25.69 61.81)", color: "#d6ffeb", opacity: [0.5, 0.28, 0.1] },
    ],
  },
};

/** How far out each of a glow's opacities stands. The last is none, at its edge. */
export const GLOW_STOPS = [0, 0.33, 0.67] as const;
