/** "Add the styles" becomes "add-the-styles". Letters of any language stay, so a heading in Japanese has an address too. */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/** The addresses of the headings of one list, each its own: a second "Install" is "install-2". */
export function anchorsOf(headings: readonly { title: string; id?: string | undefined }[]): string[] {
  const taken = new Set(headings.flatMap(({ id }) => (id === undefined ? [] : [id])));
  return headings.map(({ title, id }) => {
    if (id !== undefined) return id;
    const own = slug(title) || "section";
    let free = own;
    for (let n = 2; taken.has(free); n += 1) free = `${own}-${n}`;
    taken.add(free);
    return free;
  });
}

/** The heading a link in the page leads to. Letters outside English come written as %E3 in some links. */
export function headingOf(href: string): HTMLElement | null {
  const id = href.slice(1);
  try {
    return document.getElementById(id) ?? document.getElementById(decodeURIComponent(id));
  } catch {
    return document.getElementById(id);
  }
}
