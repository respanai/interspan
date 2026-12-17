import type { CommandItem, HttpMethod } from "../index";

/** A page in a docs set's sidebar, a link out of it, or a folder of them. */
export type DocsNode =
  | { name: string; href: string; method?: HttpMethod; children?: never }
  | { name: string; children: DocsNode[]; href?: never; method?: never };

/** A side menu: where it leads back to, what it is, and its pages. */
export type DocsTree = { back?: { name: string; href: string }; name?: string; nodes: DocsNode[]; groups?: boolean };

/** One docs set, a tab in the header: Platform, API reference. */
export type DocsSet = {
  /** Its key in the menus, and in the address of each page that is in no sidebar. */
  key: string;
  name: string;
  /** Its home: where its tab leads. */
  href: string;
  /** Its sidebar. */
  nodes: DocsNode[];
  /**
   * How the sidebar shows the set's folders:
   *  - folders (the default): each opens and closes in place
   *  - groups: each is a named group with all its pages in view, as a GitBook SUMMARY.md groups them
   *  - sections: the set's menu lists its pages and one link into each folder, and a folder's menu lists only its
   *    own pages, under a way back to the set
   */
  menu?: "folders" | "groups" | "sections";
};

/** A page, for search and for the sets that leave it out of their sidebar. */
export type DocsPageEntry = {
  href: string;
  title: string;
  set: string;
  group?: string;
  trail?: string;
  keywords?: string;
};

/** What the shell needs for every page, sent once with the layout: each side menu, which one a page shows, and search. */
export type ShellData = {
  /** The menu each page shows, by the page's address. */
  menuOf: Record<string, string>;
  /** Each side menu by its key: a set's key, or `<set>:<folder>` for a section. */
  trees: Record<string, DocsTree>;
  search: CommandItem[];
};

const pagesOf = (nodes: DocsNode[]): string[] =>
  nodes.flatMap((node) => (node.children ? pagesOf(node.children) : [node.href]));
const firstPage = (node: DocsNode): string | undefined =>
  node.children ? node.children.map(firstPage).find(Boolean) : node.href;

/**
 * The shell's data from the docs sets and their pages. Search is Interspan's Command, which finds over a fixed list:
 * every page in a sidebar, by its title, under its set. A page is also found by its keywords.
 */
export function shellData(sets: DocsSet[], pages: DocsPageEntry[]): ShellData {
  const menuOf: ShellData["menuOf"] = {};
  const trees: ShellData["trees"] = {};
  const assign = (key: string, hrefs: string[]) => {
    for (const href of hrefs) menuOf[href] ??= key;
  };
  for (const set of sets) {
    if (set.menu !== "sections") {
      trees[set.key] = { nodes: set.nodes, groups: set.menu === "groups" };
      continue;
    }
    // The set's menu: its pages and one link into each section. A section's menu leads back to the set.
    for (const node of set.nodes) {
      if (!node.children) continue;
      const key = `${set.key}:${node.name}`;
      trees[key] = { back: { name: set.name, href: set.href }, name: node.name, nodes: node.children };
      assign(key, pagesOf(node.children));
    }
    trees[set.key] = {
      nodes: set.nodes.flatMap((node) =>
        node.children ? (firstPage(node) ? [{ name: node.name, href: firstPage(node)! }] : []) : [node],
      ),
    };
  }
  for (const set of sets) assign(set.key, pagesOf(set.nodes));
  // Pages a sidebar leaves out still open under their own set's menu.
  for (const page of pages) menuOf[page.href] ??= page.set;
  const shown = new Set(Object.values(trees).flatMap((tree) => pagesOf(tree.nodes)));
  const search: CommandItem[] = pages.flatMap((page) =>
    shown.has(page.href)
      ? [
          {
            group: page.group ?? sets.find((set) => set.key === page.set)?.name ?? "Docs",
            title: page.title,
            href: page.href,
            trail: page.trail,
            keywords: page.keywords,
          },
        ]
      : [],
  );
  return { menuOf, trees, search };
}
