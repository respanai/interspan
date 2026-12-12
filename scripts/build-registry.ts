// Writes the shadcn registry: site/public/r/<name>.json for each item and site/public/r/registry.json for all.
// `npx shadcn add <site>/r/button.json` then copies the component, its styles and what it needs into a project.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { registry, site as home, target, type RegistryItem } from "../packages/paper/registry.ts";

// PAPER_SITE points the registry at another address, to try it before a deploy.
const site = process.env.PAPER_SITE ?? home;

const root = new URL("..", import.meta.url).pathname;
const out = `${root}site/public/r`;
mkdirSync(out, { recursive: true });

const items = (Object.entries(registry) as [string, RegistryItem][]).map(([name, item]) => ({
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: `paper-${name}`,
  type: "registry:component",
  title: `Paper ${name}`,
  dependencies: item.packages ?? [],
  registryDependencies: (name === "base" ? [] : ["base", ...(item.needs ?? [])]).map((n) => `${site}/r/${n}.json`),
  files: item.files.map((file) => ({
    path: `packages/paper/src/${file}`,
    type: "registry:file",
    target: `${target}/${file}`,
    content: readFileSync(`${root}packages/paper/src/${file}`, "utf8"),
  })),
}));

for (const item of items) writeFileSync(`${out}/${item.name.replace("paper-", "")}.json`, JSON.stringify(item, null, 2) + "\n");
writeFileSync(
  `${out}/registry.json`,
  JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "paper",
      homepage: site,
      items: items.map(({ files, ...rest }) => ({ ...rest, files: files.map(({ content, ...f }) => f) })),
    },
    null,
    2,
  ) + "\n",
);
console.log(`registry: ${items.length} items written to site/public/r`);
