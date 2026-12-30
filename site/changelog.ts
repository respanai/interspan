import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CHARTS, COMPONENTS } from "@/components/nav";

/** The components a release's notes name, in order, for a release nobody named: "Table, Button and Row". */
function touched(notes: string[]) {
  const known = [...COMPONENTS, ...CHARTS];
  const names = [...new Set(notes.flatMap((n) => n.match(/\b[A-Z][A-Za-z]+\b/g) ?? []))].filter((n) => known.includes(n));
  if (names.length > 3) return `${names.slice(0, 3).join(", ")} and more`;
  return names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : (names[0] ?? "Fixes");
}

export type Release = { version: string; date: string; title: string; notes: string[] };

/** The releases in CHANGELOG.md at the repo root, newest first. That file is the one source; this page and the footer read it. */
export const releases: Release[] = readFileSync(join(process.cwd(), "..", "CHANGELOG.md"), "utf8")
  .split(/^## /m)
  .slice(1)
  .map((block) => {
    const [head = "", ...lines] = block.trim().split("\n");
    const [, version = "", date = ""] = /^(\S+) \((.+)\)$/.exec(head.trim()) ?? [];
    const notes = lines.filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
    // The first plain line under the version is the release's title: what a person can now do, in a few words. Without one, the components it changed.
    const title = lines.map((l) => l.trim()).find((l) => l && !l.startsWith("- ")) ?? touched(notes);
    return { version, date, title, notes };
  });

/** The newest release out. A section still being written says "unreleased" in place of its date. */
export const current = releases.find((r) => r.date !== "unreleased")?.version ?? "";
