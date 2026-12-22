import { createMemo, For, Show } from "solid-js";
import { compact } from "./chart-format";
import { CopyButton } from "./copy-button";
import { flag } from "./flag";
import { ScrollThumb } from "./scroll-thumb";

export type DiffMaxHeight = "compact" | "full";

export type DiffBlockProps = {
  /** Unified diff text (`---`, `+++`, `@@ ... @@`, `+...`, `-...`, context lines). */
  diff: string;
  /** Optional file path or header title shown above the diff. */
  title?: string;
  /** Show a Copy button in the header. Defaults to true. */
  copy?: boolean;
  /** Compute and display `+added` / `−removed` line counts in the header. Defaults to true. */
  showStats?: boolean;
  /** Cap vertical height at the large chart size with vertical scrolling (`compact`), or expand (`full`). Defaults to `compact`. */
  maxHeight?: DiffMaxHeight;
};

type DiffLineKind = "add" | "del" | "hunk" | "meta" | "ctx";
type DiffLine = { kind: DiffLineKind; text: string };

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

function parseDiff(diff: string): { lines: DiffLine[]; added: number; removed: number } {
  if (!diff) return { lines: [], added: 0, removed: 0 };
  const raw = diff.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
  const lines: DiffLine[] = [];
  let added = 0;
  let removed = 0;
  for (const text of raw) {
    if (text.startsWith("@@")) {
      lines.push({ kind: "hunk", text });
    } else if (isMetaLine(text)) {
      lines.push({ kind: "meta", text });
    } else if (text.startsWith("+")) {
      added += 1;
      lines.push({ kind: "add", text });
    } else if (text.startsWith("-")) {
      removed += 1;
      lines.push({ kind: "del", text });
    } else {
      lines.push({ kind: "ctx", text });
    }
  }
  return { lines, added, removed };
}

/** The counts in words, for a screen reader: "12 lines added, 4 removed". */
function statWords(added: number, removed: number): string {
  const lines = (n: number) => `${n} ${n === 1 ? "line" : "lines"}`;
  if (added > 0 && removed > 0) return `${lines(added)} added, ${removed} removed`;
  if (added > 0) return `${lines(added)} added`;
  if (removed === 0) return "No lines changed";
  return `${lines(removed)} removed`;
}

const SQUARES = 5;
/**
 * How many lines a change added and removed, for a row of commits, files or repos: green with a plus, red with a minus,
 * then five squares split by their share. A change under five lines gets a square a line; what is left stays gray.
 */
export function DiffStat(props: { added: number; removed: number }) {
  const share = (n: number) => Math.floor((n * SQUARES) / Math.max(props.added + props.removed, SQUARES));
  const green = () => share(props.added);
  const red = () => share(props.removed);
  return (
    <span class="interspan-diff-stat">
      <span class="interspan-visually-hidden">{statWords(props.added, props.removed)}</span>
      <span class="interspan-diff-stat-add" aria-hidden="true">{`+${compact(props.added, "count")}`}</span>
      <span class="interspan-diff-stat-del" aria-hidden="true">{`\u2212${compact(props.removed, "count")}`}</span>
      <span class="interspan-diff-stat-squares" aria-hidden="true">
        <For each={[0, 1, 2, 3, 4]}>{(i) => <i data-kind={i < green() ? "add" : i < green() + red() ? "del" : undefined} />}</For>
      </span>
    </span>
  );
}

/**
 * Semantic unified code diff block for agent file edits, patches and pull request reviews.
 * Parses unified diff lines into additions, deletions, hunks, file headers and context without raw HTML injection.
 */
export function DiffBlock(props: DiffBlockProps) {
  const showCopy = () => props.copy ?? true;
  const showStats = () => props.showStats ?? true;
  const maxHeight = () => props.maxHeight ?? "compact";
  const isFull = () => maxHeight() === "full";
  const parsed = createMemo(() => parseDiff(props.diff));
  const hasStats = () => showStats() && (parsed().added > 0 || parsed().removed > 0);
  const hasHeader = () => Boolean(props.title || hasStats() || showCopy());

  return (
    <div class="interspan-diff" data-max-height={maxHeight()}>
      <Show when={hasHeader()}>
        <div class="interspan-diff-head" data-copy={flag(showCopy())}>
          <span class="interspan-diff-title">{props.title ?? ""}</span>
          <span class="interspan-diff-actions">
            <Show when={hasStats()}>
              <span class="interspan-diff-stats">
                <Show when={parsed().added > 0}>
                  <span class="interspan-diff-stat-add" aria-hidden="true">
                    +{parsed().added}
                  </span>
                </Show>
                <Show when={parsed().removed > 0}>
                  <span class="interspan-diff-stat-del" aria-hidden="true">
                    {"\u2212"}
                    {parsed().removed}
                  </span>
                </Show>
                <span class="interspan-visually-hidden">{statWords(parsed().added, parsed().removed)}</span>
              </span>
            </Show>
            <Show when={showCopy()}>
              <CopyButton text={props.diff} />
            </Show>
          </span>
        </div>
      </Show>
      <div class="interspan-diff-scroll">
        <pre class="interspan-diff-body interspan-scroll" data-axis={isFull() ? "x" : "both"}>
          <code class="interspan-diff-code">
            <For each={parsed().lines}>
              {(line) => (
                <span class="interspan-diff-line" data-kind={line.kind}>
                  {line.kind === "add" || line.kind === "del" ? (
                    <>
                      <span class="interspan-diff-mark">{line.text.slice(0, 1)}</span>
                      {line.text.slice(1)}
                    </>
                  ) : (
                    line.text
                  )}
                </span>
              )}
            </For>
          </code>
        </pre>
        <Show when={!isFull()}>
          <ScrollThumb axis="y" />
        </Show>
        <ScrollThumb axis="x" />
      </div>
    </div>
  );
}
