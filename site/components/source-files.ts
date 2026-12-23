import { readFileSync } from "node:fs";
import { join } from "node:path";
import { registry, type RegistryItem, type RegistryName } from "interspan/pages/registry";

const src = join(process.cwd(), "../packages/pages/src");
export const readSource = (file: string) => readFileSync(join(src, file), "utf8").trimEnd();

/** Every file a component page shows. The base has no page of its own. */
export const sourceFiles = [
  ...new Set((Object.keys(registry) as RegistryName[]).filter((name) => name !== "base").flatMap((name) => (registry[name] as RegistryItem).files)),
];

/** Where a file's colored code is served, as JSON. */
export const sourceHref = (file: string) => `/source/${file}.json`;
