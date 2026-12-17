import type { DocsNode } from "./nav";

type Entry = { name: string; href?: string; indent: number; entries: Entry[] };

/**
 * A sidebar from a GitBook-style SUMMARY.md: each `## Group` is a folder, and each `- [Name](page.md)` a page, nested
 * by its indent. A page with pages under it is a folder that opens with itself. Lines that are neither, such as the
 * file's title and its intro, are skipped. `href` turns a page's path, as the file writes it, into its address.
 */
export function readSummary(markdown: string, href: (path: string) => string): DocsNode[] {
  const root: Entry = { name: "", indent: -1, entries: [] };
  let open: Entry[] = [root];
  let fenced = false;
  for (const line of markdown.split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const heading = /^##\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      const group: Entry = { name: heading[1]!, indent: -1, entries: [] };
      root.entries.push(group);
      open = [root, group];
      continue;
    }
    const item = /^(\s*)[-*+]\s+\[([^\]]+)\]\(([^)\s]+)\)/.exec(line);
    if (!item) continue;
    const indent = item[1]!.replace(/\t/g, "  ").length;
    // The root and a group stand at -1, so only pages close.
    while (open[open.length - 1]!.indent >= indent) open.pop();
    const entry: Entry = { name: item[2]!, href: href(item[3]!), indent, entries: [] };
    open[open.length - 1]!.entries.push(entry);
    open.push(entry);
  }
  const nodes = (entries: Entry[]): DocsNode[] =>
    entries.map((entry) => {
      if (!entry.entries.length)
        return entry.href ? { name: entry.name, href: entry.href } : { name: entry.name, children: [] };
      const children = nodes(entry.entries);
      return {
        name: entry.name,
        children: entry.href ? [{ name: entry.name, href: entry.href }, ...children] : children,
      };
    });
  return nodes(root.entries);
}
