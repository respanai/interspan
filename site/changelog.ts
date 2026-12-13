import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Release = { version: string; date: string; title: string; notes: string[] };

/** The releases in CHANGELOG.md at the repo root, newest first. That file is the one source; this page and the footer read it. */
export const releases: Release[] = readFileSync(join(process.cwd(), "..", "CHANGELOG.md"), "utf8")
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [head = "", ...lines] = block.trim().split("\n");
    const [, version = "", date = ""] = /^(\S+) \((.+)\)$/.exec(head.trim()) ?? [];
    // The first plain line under the version is the release's title: what a person can now do, in a few words.
    const title = lines.map((l) => l.trim()).find((l) => l && !l.startsWith("- ")) ?? version;
    return { version, date, title, notes: lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2)) };
  });

/** The newest release out. A section still being written says "unreleased" in place of its date. */
export const current = releases.find((r) => r.date !== "unreleased")?.version ?? "";
