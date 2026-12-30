// Writes each docs page of the built site as Markdown beside its HTML (/pages/button/ is also /pages/button.md), then
// llms.txt, a list of them, and llms-full.txt, all of them in one file. It reads the page as built, so the two never differ.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { parse, type DefaultTreeAdapterTypes as Dom } from "parse5";

const out = join(import.meta.dirname, "../site/out");
type Element = Dom.Element;
type Node = Dom.ChildNode;

const isElement = (node: Node): node is Element => "tagName" in node;
const attr = (node: Element, name: string) => node.attrs.find((a) => a.name === name)?.value;
const has = (node: Element, name: string) => (attr(node, "class") ?? "").split(" ").includes(name);
const childrenOf = (node: Element) => node.childNodes.filter((n) => isElement(n) || n.nodeName === "#text");

function find(node: Element, test: (n: Element) => boolean): Element | undefined {
  for (const child of node.childNodes) {
    if (!isElement(child)) continue;
    const hit = test(child) ? child : find(child, test);
    if (hit) return hit;
  }
}
const findAll = (node: Element, test: (n: Element) => boolean): Element[] =>
  node.childNodes.filter(isElement).flatMap((child) => (test(child) ? [child] : findAll(child, test)));

const text = (node: Node): string =>
  node.nodeName === "#text" ? (node as Dom.TextNode).value : isElement(node) ? (node.tagName === "br" ? "\n" : node.childNodes.map(text).join("")) : "";
/** Marks and words only a screen reader or a pointer uses. */
const isAside = (node: Element) => attr(node, "aria-hidden") === "true" || has(node, "interspan-visually-hidden") || ["script", "style", "svg", "noscript", "template"].includes(node.tagName);

/** Words in a line, with their code and links. A copy button around code says "Copied" too, which is left out. */
function inline(node: Node): string {
  if (node.nodeName === "#text") return (node as Dom.TextNode).value.replace(/\s+/g, " ");
  if (!isElement(node) || isAside(node)) return "";
  const inner = () => node.childNodes.map(inline).join("");
  if (node.tagName === "code") return `\`${text(node).trim()}\``;
  if (node.tagName === "a") {
    const href = attr(node, "href") ?? "";
    const words = inner().trim();
    return !words || href.startsWith("#") ? words : `[${words}](${href})`;
  }
  if (node.tagName === "button") return find(node, (n) => n.tagName === "code") ? inner() : "";
  if (["strong", "b"].includes(node.tagName)) return `**${inner().trim()}**`;
  return inner() + (["div", "p", "li"].includes(node.tagName) ? " " : "");
}
const line = (node: Element) => inline(node).replace(/ +/g, " ").trim();

const fence = (code: string, lang = "") => `\`\`\`${lang}\n${code.replace(/\n+$/, "")}\n\`\`\``;
const langOf = (code: string) => (/^(npm|npx|curl|mkdir)\b/.test(code) ? "bash" : /^\s*[{[]/.test(code) && !/=>|import /.test(code) ? "json" : "tsx");
const pre = (node: Element) => {
  const block = node.tagName === "pre" ? node : find(node, (n) => n.tagName === "pre");
  return block ? fence(text(block), langOf(text(block))) : "";
};

function table(node: Element) {
  const rows = findAll(node, (n) => n.tagName === "tr").map((row) => findAll(row, (n) => n.tagName === "td" || n.tagName === "th").map((cell) => line(cell).replace(/\|/g, "\\|") || text(cell).trim()));
  const [head, ...body] = rows;
  if (!head) return "";
  const written = (cells: string[]) => `| ${cells.join(" | ")} |`;
  return [written(head), written(head.map(() => "---")), ...body.map(written)].join("\n");
}

/** A page's parts in order, each as Markdown. */
function blocks(node: Element): string[] {
  return childrenOf(node).flatMap((child): string[] => {
    if (!isElement(child)) return text(child).trim() ? [text(child).trim()] : [];
    if (isAside(child)) return [];
    const { tagName } = child;
    // A component's source is one address away, as a file with its styles.
    if (tagName === "section" && find(child, (n) => n.tagName === "h2" && attr(n, "id") === "source")) return [];
    if (/^h[1-6]$/.test(tagName)) return [`${"#".repeat(Number(tagName[1]))} ${line(child).replace(/\s*#$/, "")}`];
    if (tagName === "p") return line(child) ? [line(child)] : [];
    if (tagName === "table") return [table(child)];
    if (tagName === "pre" || has(child, "interspan-codeblock")) return [pre(child)].filter(Boolean);
    // An example is its code, for each framework. The specimen itself is for eyes.
    if (has(child, "example")) return panels(child).filter((p) => p.name !== "Preview").flatMap((p) => [`${p.name}:`, pre(p.panel)]);
    if (has(child, "interspan-tabs")) return panels(child).flatMap((p) => [`${p.name}:`, ...blocks(p.panel)]);
    if (has(child, "stage") || has(child, "example-stage") || has(child, "gallery-frame") || tagName === "iframe") return [];
    if (tagName === "ul" || tagName === "ol") {
      const items = childrenOf(child).filter((n): n is Element => isElement(n) && n.tagName === "li");
      // An item that holds a block of its own, such as a step, is a part of the page. Any other is one line.
      if (items.some((item) => find(item, (n) => ["pre", "table", "h2", "h3"].includes(n.tagName)))) return items.flatMap(blocks);
      return [items.map((item, i) => `${tagName === "ol" ? `${i + 1}.` : "-"} ${line(item)}`).join("\n")].filter(Boolean);
    }
    if (tagName === "button" || tagName === "nav") return [];
    if (tagName === "a" || tagName === "span" || tagName === "code") return line(child) ? [line(child)] : [];
    return blocks(child);
  });
}

/** The views of a row of tabs, by name. */
function panels(node: Element) {
  const names = findAll(node, (n) => attr(n, "role") === "tab").map((n) => line({ ...n, tagName: "span" } as Element));
  return findAll(node, (n) => attr(n, "role") === "tabpanel").map((panel, i) => ({ name: names[i] ?? "", panel }));
}

const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : e.name === "index.html" ? [join(dir, e.name)] : []));

const site = "https://interspan.respan.ai";
type Written = { href: string; title: string; lead: string; markdown: string };
const pages = new Map<string, Written>();
for (const file of [...walk(join(out, "pages")), ...walk(join(out, "skills"))]) {
  const path = `/${relative(out, dirname(file))}/`;
  const document = parse(readFileSync(file, "utf8"));
  const html = document.childNodes.find((n): n is Element => n.nodeName === "html");
  const main = html && find(html, (n) => attr(n, "id") === "main");
  if (!main) throw new Error(`build-markdown: ${path} has no main`);
  const parts = blocks(main);
  const title = parts[0]?.replace(/^# /, "") ?? "";
  const markdown = `${parts.join("\n\n")}\n`.replace(/\]\(\/(pages|skills)\/([^)#]*?)\/?(#[^)]*)?\)/g, (_, part: string, rest: string, hash = "") => `](${site}/${part}${rest ? `/${rest}` : ""}.md${hash})`).replace(/\]\(\//g, `](${site}/`);
  const target = join(out, `${path.replace(/\/$/, "")}.md`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, markdown);
  pages.set(path, { href: path, title, lead: parts[1] ?? "", markdown });
}

// The list follows the site's own menu: its groups, in its order.
const { GROUPS } = await import("../site/components/nav.ts");
const listed = [{ name: "Start", items: [{ name: "Overview", href: "/pages/" }, { name: "Components", href: "/pages/components/" }, { name: "Skills", href: "/skills/" }] }, ...GROUPS];
const mark = (href: string) => `${site}${href.replace(/\/$/, "")}.md`;
const groups = new Map<string, Written[]>();
for (const group of listed)
  for (const item of group.items) {
    const page = pages.get(item.href);
    if (!page) throw new Error(`build-markdown: the menu's ${item.href} has no page`);
    groups.set(group.name, [...(groups.get(group.name) ?? []), page]);
  }
const intro = `# Interspan

> Open source React and SolidJS components, charts and design tokens. One install, one stylesheet, light and dark.

Each page below is Markdown, with the component's props and its examples in React and SolidJS. The source of a component with its styles is a file too: ${site}/r/button.json. The design rules are one skill: ${site}/skills/interspan/SKILL.md. All of it in one file: ${site}/llms-full.txt.
`;
writeFileSync(
  join(out, "llms.txt"),
  `${intro}\n${[...groups].map(([name, items]) => `## ${name}\n\n${items.map((p) => `- [${p.title}](${mark(p.href)}): ${p.lead}`).join("\n")}\n`).join("\n")}`,
);
// SolidJS takes the same props, so the one file shows each example once.
const withoutSolid = (markdown: string) => markdown.replace(/SolidJS:\n\n```tsx\n[\s\S]*?\n```\n\n?/g, "").replace(/^React:\n\n/gm, "");
// The changelog is history, and longer than all the rest: linked, not included.
writeFileSync(join(out, "llms-full.txt"), `${intro}\n${[...groups.values()].flat().filter((p) => p.href !== "/pages/changelog/").map((p) => withoutSolid(p.markdown)).join("\n---\n\n")}`);
console.log(`markdown: ${pages.size} pages, llms.txt and llms-full.txt written to site/out`);
