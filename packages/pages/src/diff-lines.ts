// A unified diff as lines that each know what they are. Plain functions, no framework, so every build shares them.

export type DiffLineKind = "add" | "del" | "hunk" | "meta" | "ctx";
export type DiffLine = { kind: DiffLineKind; text: string };

function isMetaLine(line: string): boolean {
  return (
    line === "---" ||
    line === "+++" ||
    line.startsWith("--- ") ||
    line.startsWith("+++ ") ||
    line.startsWith("---\t") ||
    line.startsWith("+++\t") ||
    line.startsWith("diff --git ") ||
    line.startsWith("index ") ||
    line.startsWith("new file mode ") ||
    line.startsWith("deleted file mode ") ||
    line.startsWith("old mode ") ||
    line.startsWith("new mode ") ||
    line.startsWith("rename from ") ||
    line.startsWith("rename to ") ||
    line.startsWith("similarity index ") ||
    line.startsWith("Binary files ") ||
    line.startsWith("\\ No newline")
  );
}

/** How many lines a hunk holds, before and after: "@@ -12,3 +12,4 @@" is 3 and 4, and "@@ -1 +1 @@" is one of each. */
const HUNK = /^@@ -\d+(?:,(\d+))? \+\d+(?:,(\d+))? @@/;
const heldBy = (count: string | undefined) => (count === undefined ? 1 : Number(count));

export function parseDiff(diff: string): { lines: DiffLine[]; added: number; removed: number } {
  if (!diff) return { lines: [], added: 0, removed: 0 };
  const lines: DiffLine[] = [];
  let added = 0;
  let removed = 0;
  // What is left of the hunk being read. Inside it a line that starts "--- " is a line taken out, a comment in SQL say.
  let before = 0;
  let after = 0;
  for (const text of diff.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n")) {
    const isInside = before > 0 || after > 0;
    if (!isInside && text.startsWith("@@")) {
      const hunk = HUNK.exec(text);
      before = hunk ? heldBy(hunk[1]) : 0;
      after = hunk ? heldBy(hunk[2]) : 0;
      lines.push({ kind: "hunk", text });
    } else if (text.startsWith("\\ No newline") || (!isInside && isMetaLine(text))) {
      lines.push({ kind: "meta", text });
    } else if (text.startsWith("+")) {
      added += 1;
      after -= 1;
      lines.push({ kind: "add", text });
    } else if (text.startsWith("-")) {
      removed += 1;
      before -= 1;
      lines.push({ kind: "del", text });
    } else {
      before -= 1;
      after -= 1;
      lines.push({ kind: "ctx", text });
    }
  }
  return { lines, added, removed };
}
