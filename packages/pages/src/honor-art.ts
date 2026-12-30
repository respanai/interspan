// The pictures of an honor, 14 tall and as wide as they need, in one color: an x is drawn, a dot is the plate.

export const honorArt = {
  honorGoat: [
    "....x....x....",
    "...xx....xx...",
    "..xx......xx..",
    "..xx......xx..",
    "..xxx....xxx..",
    "...xxxxxxxx...",
    "xxx.xxxxxx.xxx",
    ".xxxxxxxxxxxx.",
    "....x.xx.x....",
    "....xxxxxx....",
    ".....xxxx.....",
    ".....xxxx.....",
    "......xx......",
    "......xx......",
  ],
  honorTen: [
    "...................",
    "...................",
    "...xx..xxxx........",
    ".xxx.xxxxxx........",
    "xxxx.xx..xx........",
    "..xx.xx..xx.xx...xx",
    ".xx.xx..xx.xxx.xxx.",
    ".xx.xx..xx..xxxxx..",
    ".xx.xx..xx...xxx...",
    "xx.xx..xx..xxxxx...",
    "xx.xxxxxx.xxx.xxx..",
    "xx..xxxx..xx...xx..",
    "...................",
    "...................",
  ],
  honorCrown: [
    "..............",
    "......xx......",
    ".x...xxxx...x.",
    "xxx...xx...xxx",
    ".x...xxxx...x.",
    ".xx..xxxx..xx.",
    ".xxxxxxxxxxxx.",
    ".xxxxxxxxxxxx.",
    ".xxxxxxxxxxxx.",
    "..xxxxxxxxxx..",
    "..............",
    "..xxxxxxxxxx..",
    "..xxxxxxxxxx..",
    "..............",
  ],
  honorOne: [
    "..............",
    "...x......x...",
    ".xxxxxxxxxxxx.",
    ".xxxxxxxxxxxx.",
    ".x..........x.",
    ".x....xx....x.",
    ".x...xxx....x.",
    ".x....xx....x.",
    ".x....xx....x.",
    ".x....xx....x.",
    ".x...xxxx...x.",
    ".x..........x.",
    ".xxxxxxxxxxxx.",
    "..............",
  ],
};
export type HonorArt = keyof typeof honorArt;

/** A picture as one path, each run of pixels a bar of its own. */
export const honorPath = (art: HonorArt) =>
  honorArt[art].flatMap((row, y) => [...row.matchAll(/x+/g)].map(({ 0: run, index }) => `M${index} ${y}h${run.length}v1h-${run.length}z`)).join("");

/** What a picture already says of a name, so the plate doesn't write it twice: "10x" for honorTen. */
export const honorSays = (art: HonorArt, name: string) => (art === "honorTen" && name.startsWith("10x ") ? "10x " : "");
