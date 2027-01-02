/** Where a match of a bracket stands: `line` reads from the first round to the final, `halves` lets two sides meet at it. Columns and rows count from one, and the first row is the rounds' names. */
export type BracketPlace = { side: "start" | "end" | "final"; line: { column: string; row: string }; halves: { column: string; row: string } };

/** `first` is how many matches the first round has: one, two, four or eight. */
export function bracketPlace(first: number, round: number, match: number): BracketPlace {
  const rounds = Math.log2(first) + 1, here = first / 2 ** round, span = 2 ** round, half = here / 2, isLast = round === rounds - 1;
  const row = (at: number) => `${at * span + 2} / span ${span}`, side = isLast ? "final" : match < half ? "start" : "end";
  // Of four rounds the semifinals stand in between the two matches before them, a step further in: there is a narrow column for it on both sides.
  const isStep = rounds === 4 && round === 2, middle = rounds === 4 ? 4 : rounds, last = 2 * middle - 1;
  const column = isLast ? `${middle}` : side === "start" ? (isStep ? "2 / span 2" : `${round + 1}`) : isStep ? "5 / span 2" : `${last - round}`;
  return { side, line: { column: `${round + 1}`, row: row(match) }, halves: { column, row: isLast ? `2 / span ${Math.max(1, first / 2)}` : row(match % half) } };
}
/** The same as custom properties. */
export const bracketStyle = ({ line, halves }: BracketPlace): Record<string, string> => ({
  "--interspan-bracket-line-column": line.column, "--interspan-bracket-line-row": line.row, "--interspan-bracket-halves-column": halves.column, "--interspan-bracket-halves-row": halves.row,
});
