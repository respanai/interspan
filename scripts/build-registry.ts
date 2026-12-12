// Writes the shadcn registry: site/public/r/<name>.json for each item and site/public/r/registry.json for all.
// `npx shadcn add <site>/r/button.json` then copies the component, its styles and what it needs into a project.
// The same files go to site/public/r/<version>/ too. Those are committed and never rewritten, so a pinned install
// (`<site>/r/0.15.0/button.json`) always gets the same code, and so does everything it needs.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { registry, site as home, target, type RegistryItem } from "../packages/pages/registry.ts";

// INTERSPAN_SITE points the registry at another address, to try it before a deploy.
const site = process.env.INTERSPAN_SITE ?? home;

const root = new URL("..", import.meta.url).pathname;
const { version } = JSON.parse(readFileSync(`${root}packages/pages/package.json`, "utf8")) as { version: string };

function write(folder: string) {
  const out = `${root}site/public/${folder}`;
  mkdirSync(out, { recursive: true });

  const items = (Object.entries(registry) as [string, RegistryItem][]).map(([name, item]) => ({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: `interspan-${name}`,
    type: "registry:component",
    title: `Interspan ${name}`,
    dependencies: item.packages ?? [],
    registryDependencies: (name === "base" ? [] : ["base", ...(item.needs ?? [])]).map(
      (n) => `${site}/${folder}/${n}.json`,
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
        $schema: "https://ui.shadcn.com/schema/registry.json",
        name: "interspan-pages",
        homepage: site,
        items: items.map(({ files, ...rest }) => ({ ...rest, files: files.map(({ content, ...f }) => f) })),
      },
      null,
      2,
    ) + "\n",
  );
  console.log(`registry: ${items.length} items written to site/public/${folder}`);
}

write("r");
write(`r/${version}`);
