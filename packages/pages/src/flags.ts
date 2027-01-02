// Flags, 13 by 9, one letter a pixel. Their own colors, calmed, so a page full of them stays quiet beside faces and words.
import { paintedPaths } from "./pixels";

const COLORS = { r: "#b5524b", b: "#46557f", w: "#f4f2ec", o: "#dd9a5b", g: "#5f8f68", y: "#e6c269" };

const ROWS = {
  cn: [
    "rrrrrrrrrrrrr",
    "rrryrryrrrrrr",
    "rryyyrrrrrrrr",
    "rrryrrryrrrrr",
    "rrrrrrrrrrrrr",
    "rrrrrryrrrrrr",
    "rrrrrrrrrrrrr",
    "rrrrrrrrrrrrr",
    "rrrrrrrrrrrrr",
  ],
  in: [
    "ooooooooooooo",
    "ooooooooooooo",
    "ooooooooooooo",
    "wwwwwwbwwwwww",
    "wwwwwbwbwwwww",
    "wwwwwwbwwwwww",
    "ggggggggggggg",
    "ggggggggggggg",
    "ggggggggggggg",
  ],
  us: [
    "bbbbbbrrrrrrr",
    "bwbwbbwwwwwww",
    "bbwbwbrrrrrrr",
    "bwbwbbwwwwwww",
    "bbbbbbrrrrrrr",
    "wwwwwwwwwwwww",
    "rrrrrrrrrrrrr",
    "wwwwwwwwwwwww",
    "rrrrrrrrrrrrr",
  ],
} as const;

/** The countries there is a flag for, by their two letters. */
export type FlagCountry = keyof typeof ROWS;
/** A flag as one path a color. */
export const flagPaths = (country: FlagCountry) => paintedPaths(ROWS[country] as unknown as string[], COLORS);
