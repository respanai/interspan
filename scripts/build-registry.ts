// Writes packages/pages/registry.json, which `npx interspan add` reads to copy a component and what it needs from the package,
// and site/public/r/<name>.json for each item with its files inlined, so the source can also be read straight from the site.
// The site carries the newest version only. `npx interspan@<version> add` is the pinned install: npm keeps every version.
// Up to 0.142.0 each version also went to site/public/r/<version>/, about 91 files a release. Those stay as they are, so
// their addresses keep working; no more are written, so the site stays clear of its host's limit on files.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { registry, site as home, target, type RegistryItem } from "../packages/pages/registry.ts";

// INTERSPAN_SITE points the registry at another address, to try it before a deploy.
const site = process.env.INTERSPAN_SITE ?? home;

const root = new URL("..", import.meta.url).pathname;
const { version } = JSON.parse(readFileSync(`${root}packages/pages/package.json`, "utf8")) as { version: string };

const out = `${root}site/public/r`;
mkdirSync(out, { recursive: true });

const items = (Object.entries(registry) as [string, RegistryItem][]).map(([name, item]) => ({
  name: `interspan-${name}`,
  type: "registry:component",
  title: `Interspan ${name}`,
  dependencies: item.packages ?? [],
  registryDependencies: (name === "base" ? [] : ["base", ...(item.needs ?? [])]).map(
    (n) => `${site}/r/${n}.json`,
  ),
  // Shown by the CLI once the files are in: the stylesheets to import, and for the base where the fonts go.
  docs: [
    `Import once, in the root layout: ${item.files
      .filter((f) => f.endsWith(".css"))
      .map((f) => `@/${target}/${f}`)
      .join(", ")}.`,
    ...(name === "base"
      ? [`fonts.css loads Respan Mono from /fonts/respan-mono/: unzip ${site}/fonts/RespanMono.zip into public/fonts/respan-mono.`]
      : []),
  ].join(" "),
  files: item.files.map((file) => ({
    path: `packages/pages/src/${file}`,
    type: "registry:file",
    target: `${target}/${file}`,
    content: readFileSync(`${root}packages/pages/src/${file}`, "utf8"),
  })),
}));

for (const item of items)
  writeFileSync(`${out}/${item.name.replace("interspan-", "")}.json`, JSON.stringify(item, null, 2) + "\n");
writeFileSync(
  `${out}/registry.json`,
  JSON.stringify(
    {
      name: "interspan-pages",
      homepage: site,
      items: items.map(({ files, ...rest }) => ({ ...rest, files: files.map(({ content, ...f }) => f) })),
    },
    null,
    2,
  ) + "\n",
);
console.log(`registry: ${items.length} items written to site/public/r`);
// Every file an item copies brings what it imports: each "./x" import must be one of the item's files or of the items it
// needs, so an install never copies a file that points at one it left behind.
const filesOf = (name: string, seen = new Set<string>()): Set<string> => {
  if (seen.has(name)) return new Set();
  seen.add(name);
  const item = (registry as Record<string, RegistryItem>)[name];
  const own = new Set(item.files.map((f) => f.replace(/\.(tsx?|css)$/, "")));
  for (const n of ["base", ...(item.needs ?? [])]) for (const f of filesOf(n, seen)) own.add(f);
  return own;
};
const missing: string[] = [];
for (const [name, item] of Object.entries(registry) as [string, RegistryItem][]) {
  const reach = filesOf(name);
  for (const file of item.files.filter((f) => /\.tsx?$/.test(f))) {
    const source = readFileSync(`${root}packages/pages/src/${file}`, "utf8");
    for (const [, dep] of source.matchAll(/from "\.\/([^"]+)"/g)) if (!reach.has(dep)) missing.push(`${name}: ${file} imports ./${dep}`);
  }
}
if (missing.length) throw new Error(`Registry items leave out files they import:\n${missing.join("\n")}`);

// Blocks: the docs' whole screens, one file each in site/blocks, which the package carries in dist/blocks. A block is
// named by its file, so a block and a component can never share a name.
const blocks = readdirSync(`${root}site/blocks`).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(/\.tsx$/, "")).sort();
const clash = blocks.filter((b) => b in registry);
if (clash.length) throw new Error(`A block and a component share a name: ${clash.join(", ")}`);
writeFileSync(
  `${root}packages/pages/registry.json`,
  JSON.stringify({ version, site: home, target, items: registry, blocks, blockTarget: "components/blocks", solid: `https://github.com/respanai/interspan/releases/download/v${version}/interspan-solid-${version}.tgz` }, null, 2) + "\n",
);
console.log("registry: packages/pages/registry.json written");
