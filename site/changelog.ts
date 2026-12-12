import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Release = { version: string; date: string; notes: string[] };

/** The releases in CHANGELOG.md at the repo root, newest first. That file is the one source; this page and the footer read it. */
export const releases: Release[] = readFileSync(join(process.cwd(), "..", "CHANGELOG.md"), "utf8")
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [head = "", ...lines] = block.trim().split("\n");
    const [, version = "", date = ""] = /^(\S+) \((.+)\)$/.exec(head.trim()) ?? [];
    return { version, date, notes: lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2)) };
  });

export const current = releases[0]?.version ?? "";
