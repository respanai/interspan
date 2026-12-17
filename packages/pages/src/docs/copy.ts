/** Clipboard operations are bounded and invalidated when their reader leaves. */
export const DOCS_COPY_TIMEOUT_MS = 15_000;

export type DocsClipboard = Pick<Clipboard, "writeText"> | null | undefined;
export type DocsCopyStatus = "idle" | "copying" | "copied" | "error";

function assertActive(signal: AbortSignal) {
  if (signal.aborted) throw signal.reason ?? new Error("Copy cancelled");
}

export function createDocsCopySession() {
  let generation = 0;
  let active: AbortController | undefined;
  function invalidate() {
    generation++;
    active?.abort(new Error("Copy cancelled"));
    active = undefined;
  }
  return {
    invalidate,
    begin() {
      invalidate();
      const current = generation;
      const controller = new AbortController();
      active = controller;
      return {
        signal: controller.signal,
        isCurrent: () => current === generation && !controller.signal.aborted,
      };
    },
  };
}

export async function withDocsCopyDeadline<T>(
  work: (signal: AbortSignal) => Promise<T>,
  signal: AbortSignal,
  timeout = DOCS_COPY_TIMEOUT_MS,
): Promise<T> {
  assertActive(signal);
  const controller = new AbortController();
  const cancel = () => controller.abort(signal.reason ?? new Error("Copy cancelled"));
  signal.addEventListener("abort", cancel, { once: true });
  let rejectAbort: (error: unknown) => void = () => {};
  const aborted = new Promise<never>((_, reject) => {
    rejectAbort = reject;
  });
  const abort = () => rejectAbort(controller.signal.reason ?? new Error("Copy cancelled"));
  controller.signal.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => controller.abort(new Error("Copy timed out")), timeout);
  try {
    return await Promise.race([work(controller.signal), aborted]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", cancel);
    controller.signal.removeEventListener("abort", abort);
  }
}

export async function readDocsMarkdown(
  url: string,
  signal: AbortSignal,
  fetchMarkdown: typeof fetch = fetch,
): Promise<string> {
  assertActive(signal);
  const expected = new URL(url);
  const response = await fetchMarkdown(expected.href, {
    signal,
    redirect: "error",
    credentials: "same-origin",
    headers: { Accept: "text/markdown, text/plain" },
  });
  assertActive(signal);
  if (!response.ok || response.redirected || !response.url || new URL(response.url).href !== expected.href) {
    throw new Error("Markdown could not load from this page");
  }
  const mime = response.headers.get("content-type")?.split(";")[0]!.trim().toLowerCase();
  if (!["text/markdown", "text/plain", "text/x-markdown", "application/markdown"].includes(mime ?? "")) {
    throw new Error("Markdown response has an unexpected format");
  }
  const text = await response.text();
  assertActive(signal);
  if (!text.trim() || /^\s*(?:<!doctype\s+html\b|<html(?:\s|>))/i.test(text)) {
    throw new Error("Markdown response is not page text");
  }
  return text;
}

export async function writeDocsClipboard(text: string, clipboard: DocsClipboard, signal: AbortSignal) {
  assertActive(signal);
  if (!clipboard || typeof clipboard.writeText !== "function") throw new Error("Clipboard is unavailable");
  await clipboard.writeText(text);
  assertActive(signal);
}
