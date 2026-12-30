// What a search found in a name. Framework-free.

/** What was searched for, or the place of each letter found, from 0, where the app's own search is looser than words. */
export type NameMatch = string | readonly number[];
export type NamePart = { text: string; isFound: boolean };

function placesOf(text: string, match: NameMatch): ReadonlySet<number> {
  if (typeof match !== "string") return new Set(match);
  const lower = text.toLowerCase();
  const places = new Set<number>();
  // A letter that is two in lower case would move every place after it.
  if (lower.length !== text.length) return places;
  for (const word of match.toLowerCase().split(/\s+/).filter(Boolean))
    for (let at = lower.indexOf(word); at >= 0; at = lower.indexOf(word, at + word.length)) for (let i = 0; i < word.length; i++) places.add(at + i);
  return places;
}

/** The text in parts, found and not, in order. */
function partsOf(text: string, match: NameMatch | undefined): NamePart[] {
  const places = match === undefined ? new Set<number>() : placesOf(text, match);
  const parts: NamePart[] = [];
  for (let at = 0; at < text.length; at++) {
    const isFound = places.has(at);
    const last = parts.at(-1);
    if (last?.isFound === isFound) last.text += text[at];
    else parts.push({ text: text[at] ?? "", isFound });
  }
  return parts;
}

const hasFound = (parts: readonly NamePart[]) => parts.some((part) => part.isFound);

/** The name and its code, marked. Words found only in the code are marked there, and show it where it is kept in the tooltip. */
export function markedName(name: string, code: string | undefined, showCode: boolean | undefined, match: NameMatch | undefined): { name: NamePart[]; code: NamePart[] } {
  const inName = partsOf(name, match);
  const inCode = code === undefined ? [] : partsOf(code, typeof match === "string" && !hasFound(inName) ? match : undefined);
  return { name: inName, code: showCode || hasFound(inCode) ? inCode : [] };
}

/** A name of a few letters is never cut: an ellipsis would save nothing. */
export const isFew = (parts: { name: NamePart[]; code: NamePart[] }) => parts.code.length === 0 && parts.name.reduce((n, part) => n + part.text.length, 0) <= 12;
