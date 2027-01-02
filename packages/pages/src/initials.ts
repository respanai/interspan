const letters = new Intl.Segmenter("en", { granularity: "grapheme" });
/** The first letters as they are read: an emoji or an accented letter is one, however many characters it is kept in. */
const first = (text: string, count: number) => Array.from(letters.segment(text), (letter) => letter.segment).slice(0, count).join("");

/** What stands for a person without a photo: "Ada Lovelace" is AL, "ada@example.com" is AD. */
export function initialsOf(name: string): string {
  const clean = name.trim().replace(/@.*$/, "");
  const [one, two] = clean.split(/[\s._-]+/).filter(Boolean);
  // An emoji is as wide as two letters, and says enough alone.
  if (one && /^\p{Extended_Pictographic}/u.test(one)) return first(one, 1);
  if (one && two) return (first(one, 1) + first(two, 1)).toUpperCase();
  return first(clean, 2).toUpperCase() || "?";
}

/** One letter, where there is no room for two. */
export const initialOf = (name: string): string => first(initialsOf(name), 1);
