"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Row, SplitButton, Text } from "../index";
import {
  createDocsCopySession,
  readDocsMarkdown,
  withDocsCopyDeadline,
  writeDocsClipboard,
  type DocsCopyStatus,
} from "./copy";
import { say } from "../words";

/** A keyed reader/control owns one session; leaving it invalidates late outcomes. */
function useDocsCopy() {
  const session = useRef(createDocsCopySession());
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [status, setStatus] = useState<DocsCopyStatus>("idle");
  useLayoutEffect(() => {
    const current = session.current;
    return () => {
      current.invalidate();
      clearTimeout(resetTimer.current);
    };
  }, []);

  async function copy(work: (signal: AbortSignal) => Promise<void>) {
    clearTimeout(resetTimer.current);
    const attempt = session.current.begin();
    setStatus("copying");
    try {
      await withDocsCopyDeadline(work, attempt.signal);
      if (!attempt.isCurrent()) return;
      setStatus("copied");
      resetTimer.current = setTimeout(() => {
        if (attempt.isCurrent()) setStatus("idle");
      }, 2_000);
    } catch {
      if (attempt.isCurrent()) setStatus("error");
    }
  }

  return { status, copy };
}

/** What a chat is asked when a reader opens the page in it. */
const prompt = (url: string) => "Read from " + url + " so I can ask questions about it.";

/**
 * Copy the page as Markdown, with the other ways to take it in the menu beside: its Markdown, and the page opened in
 * Claude or ChatGPT. A copy answers in place.
 * markdown: the page's Markdown, by its address on this site. url: the page's public address, which a chat reads.
 */
export function PageActions({ markdown, url }: { markdown: string; url: string }) {
  const { status, copy } = useDocsCopy();
  return (
    <Row gap={16}>
      <SplitButton
        label={say("More ways to take this page")}
        onClick={() =>
          void copy(async (signal) => {
            const page = await readDocsMarkdown(new URL(markdown, window.location.origin).href, signal);
            await writeDocsClipboard(page, navigator.clipboard, signal);
          })
        }
        items={[
          { name: say("View as Markdown"), href: markdown },
          { name: say("Open in Claude"), href: "https://claude.ai/new?q=" + encodeURIComponent(prompt(url)) },
          {
            name: say("Open in ChatGPT"),
            href: "https://chatgpt.com/?hints=search&prompt=" + encodeURIComponent(prompt(url)),
          },
        ]}
      >
        {status === "copied" ? say("Copied") : say("Copy page")}
      </SplitButton>
      {status === "error" ? (
        <Text as="span" size="label" tone="secondary">
          {say("Could not copy. Use View as Markdown.")}
        </Text>
      ) : null}
    </Row>
  );
}
