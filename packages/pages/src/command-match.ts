/** What a line is found by. The icon and what choosing it does belong to the component. */
type Findable = { group: string; title: string; status?: { label: string }; detail?: string; trail?: string; keywords?: string; href?: string; copy?: string };

export type Hit<T> = { item: T; score: number; at: number; length: number };
export type HitGroup<T> = { name: string; hits: Hit<T>[] };

/**
 * How well one item answers the query, or null. Every word of the query must appear.
 * The title's start beats a word's start, which beats the middle of a word, which beats only the hidden keywords.
 */
function match<T extends Findable>(item: T, query: string): Hit<T> | null {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const title = item.title.toLowerCase();
  const all = `${title} ${item.status?.label ?? ""} ${item.detail ?? ""} ${item.trail ?? ""} ${item.keywords ?? ""}`.toLowerCase();
  if (!words.every((w) => all.includes(w))) {
    // A short slip still finds a name: "btn" finds Button. The letters come in order,
    // from the name's first letter, within twice their own length. Sentences never match this way.
    const letters = words.join("");
    if (letters.length < 2 || title[0] !== letters[0]) return null;
    let i = 0;
    let end = 0;
    for (let at = 0; at < title.length && i < letters.length; at += 1) {
      if (title[at] === letters[i]) {
        i += 1;
        end = at;
      }
    }
    return i === letters.length && end < letters.length * 2 ? { item, score: 0, at: -1, length: 0 } : null;
  }
  const first = words[0] ?? "";
  const at = title.indexOf(first);
  const startsWord = at > 0 && /[\s\-/(]/.test(title[at - 1] ?? "");
  const score = at === 0 ? 4 : startsWord ? 3 : at > 0 ? 2 : 1;
  return { item, score, at, length: at >= 0 ? first.length : 0 };
}

const plain = <T,>(item: T): Hit<T> => ({ item, score: 0, at: -1, length: 0 });

/** One line of each name: two alike would be chosen together. */
const distinct = <T extends Findable>(items: readonly T[]) => [...new Map(items.map((item) => [commandKey(item), item])).values()];

const MOST = 8;

/**
 * The lines to show, in groups. With nothing typed, the groups named in `start`, whole, or the first lines of the first one.
 * Inside a group of `items` the best answer comes first. What a source `found` keeps the source's own order and is never
 * left out: it may match by something the page can't see. Groups keep their order, except that a group whose best answer
 * matches by name comes before one that matches only by a value or a hidden word.
 */
export function commandGroups<T extends Findable>(items: readonly T[], found: readonly T[], query: string, start?: readonly string[]): HitGroup<T>[] {
  const typed = query.trim();
  if (!typed) {
    const names = start ?? items.slice(0, 1).map((item) => item.group);
    const most = start ? undefined : MOST;
    return names.map((name) => ({ name, hits: distinct(items).filter((item) => item.group === name).slice(0, most).map(plain) })).filter((g) => g.hits.length);
  }
  const own = distinct(items).map((item) => match(item, typed)).filter((hit): hit is Hit<T> => hit !== null);
  // A page the list already has is not said twice because a source found it too.
  const said = new Set(own.map((hit) => commandKey(hit.item)));
  const isNew = (item: T) => !said.has(commandKey(item)) && Boolean(said.add(commandKey(item)));
  const live = found.filter(isNew).map((item) => match(item, typed) ?? plain(item));
  return [...new Set([...items, ...found].map((item) => item.group))]
    .map((name) => {
      const of = (hits: Hit<T>[]) => hits.filter((hit) => hit.item.group === name);
      return { name, hits: [...of(own).sort((a, b) => b.score - a.score).slice(0, MOST), ...of(live)] };
    })
    .filter((g) => g.hits.length)
    .map((g, at) => ({ ...g, at, best: Math.min(Math.max(...g.hits.map((hit) => hit.score)), 2) }))
    .sort((a, b) => b.best - a.best || a.at - b.at);
}

/** One line's own name, so the choice stays on it while answers arrive around it. */
export function commandKey(item: Findable) {
  return `${item.group}-${item.title}-${item.href ?? item.copy ?? item.detail ?? item.trail ?? ""}`;
}
