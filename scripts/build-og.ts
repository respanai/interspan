// Draws the picture a shared link shows, one for each page: its name and its line, as the page says them. Runs after the
// site is built and reads the built pages, so a picture never differs from its page.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { parse, type DefaultTreeAdapterTypes as Dom } from "parse5";
import { color, toHex } from "../packages/pages/src/tokens.ts";

const root = join(import.meta.dirname, "..");
const out = join(root, "site/out");
const require = createRequire(join(root, "site/package.json"));
const { ImageResponse } = require("next/og") as typeof import("next/og");
const font = (weight: 400 | 500) => ({ name: "Inter", weight, data: readFileSync(join(root, `node_modules/@fontsource/inter/files/inter-latin-${weight}-normal.woff`)) });
const fonts = [font(400), font(500)];

const h = (style: object, children: unknown) => ({ type: "div", key: null, props: { style: { display: "flex", ...style }, children } });

function draw(name: string, line: string) {
  const size = name.length > 34 ? 72 : name.length > 18 ? 88 : 112;
  const card = h({ width: "100%", height: "100%", flexDirection: "column", justifyContent: "space-between", padding: 96, background: toHex(color.bg), color: toHex(color.text), fontFamily: "Inter" }, [
    h({ fontSize: 40, fontWeight: 500, letterSpacing: "-0.02em" }, name === "Interspan" ? "" : "Interspan"),
    h({ flexDirection: "column", gap: 24 }, [
      h({ fontSize: size, fontWeight: 500, letterSpacing: "-0.035em", lineHeight: 1.05 }, name),
      h({ fontSize: 40, lineHeight: 1.35, letterSpacing: "-0.015em", color: toHex(color["text-secondary"]), textWrap: "balance" }, line),
    ]),
  ]);
  return new ImageResponse(card as never, { width: 1200, height: 630, fonts }).arrayBuffer();
}

type Element = Dom.Element;
const attr = (node: Element, name: string) => node.attrs.find((a) => a.name === name)?.value;
function all(node: Dom.ParentNode, test: (n: Element) => boolean): Element[] {
  return node.childNodes.flatMap((child) => ("tagName" in child ? [...(test(child) ? [child] : []), ...all(child, test)] : []));
}
const meta = (page: Dom.Document, property: string) => {
  const node = all(page, (n) => n.tagName === "meta" && (attr(n, "property") ?? attr(n, "name")) === property)[0];
  return node ? attr(node, "content") : undefined;
};

/** "Button for React and SolidJS - Interspan" is Button: the picture says Interspan already. */
const nameOf = (title: string) => title.replace(/ - Interspan$/, "").replace(/ for React and SolidJS$/, "");
/** The page's own line, as many of its sentences as two lines hold. What a search result adds about every page is left out. */
const lineOf = (description: string) => {
  const [first = "", ...rest] = description.replace(/ (For React and SolidJS, with live examples|Every value as a CSS variable).*$/, "").split(/(?<=[.?]) (?=[A-Z])/);
  return rest.reduce((line, next) => (`${line} ${next}`.length <= 92 ? `${line} ${next}` : line), first);
};

let count = 0;
for (const file of readdirSync(out, { recursive: true, encoding: "utf8" })) {
  if (!file.endsWith("index.html")) continue;
  const page = parse(readFileSync(join(out, file), "utf8"));
  const image = meta(page, "og:image");
  if (!image) continue;
  const to = join(out, new URL(image).pathname);
  mkdirSync(dirname(to), { recursive: true });
  const title = meta(page, "og:title") ?? "";
  const home = title.match(/^(Interspan) - (.+)$/);
  writeFileSync(to, Buffer.from(await draw(home?.[1] ?? nameOf(title), home?.[2] ? `${home[2]}.` : lineOf(meta(page, "og:description") ?? ""))));
  count++;
}
console.log(`build-og: ${count} pictures for shared links`);
