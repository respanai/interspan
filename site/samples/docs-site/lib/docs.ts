import { readFileSync } from "node:fs";
import { join } from "node:path";
import { readSummary, shellData, type DocsNode, type DocsSet } from "interspan/docs";

const read = (path: string) => readFileSync(join(process.cwd(), "docs", path), "utf8");

/** guides/events.md is the page /docs/guides/events. */
export const hrefOf = (path: string) => `/docs/${path.replace(/(README)?\.mdx?(?=#|$)/, "")}`.replace(/\/(?=#|$)/, "");

const nodes = readSummary(read("SUMMARY.md"), hrefOf);
export const sets: DocsSet[] = [{ key: "docs", name: "Docs", href: "/docs", nodes, menu: "groups" }];

const flat = (list: DocsNode[]): { href: string; title: string }[] =>
  list.flatMap((node) => (node.children ? flat(node.children) : [{ href: node.href, title: node.name }]));
export const pages = flat(nodes);
export const data = shellData(sets, pages.map((page) => ({ ...page, set: "docs" })));

const files = [...read("SUMMARY.md").matchAll(/\]\(([^)]+\.mdx?)\)/g)].map((match) => match[1]!);

/** A page's text, by its address. The first line is its title, which the page draws itself. */
export function pageAt(href: string) {
  const file = files.find((path) => hrefOf(path) === href);
  if (!file) return null;
  const at = pages.findIndex((page) => page.href === href);
  return { file, title: pages[at]!.title, source: read(file).replace(/^# .*\n/, ""), previous: pages[at - 1], next: pages[at + 1] };
}
