import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hrefOf } from "./nav";

/** A component's lead, read from its own page when the site is built, so it is written once. */
export function leadOf(name: string) {
  const source = readFileSync(join(process.cwd(), "app", hrefOf(name).slice(1), "page.tsx"), "utf8");
  return (source.match(/const LEAD = "([^"]*)"/) ?? source.match(/<Doc [^>]*lead="([^"]*)"/))?.[1] ?? "";
}
