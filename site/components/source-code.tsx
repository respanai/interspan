"use client";
import { useEffect, useRef, useState } from "react";
import { CodeBlock } from "interspan/pages";
import type { HighlightedCode } from "interspan/highlight";

/**
 * A file's code. The page carries it as plain text, so it can be read and searched without a script; its colors, several
 * times its size, are one file of their own, fetched the first time it is on screen.
 */
export function SourceCode(props: { source: string; /** Where its colors are: /code/<…>.json. */ colors: string; title?: string }) {
  const [colored, setColored] = useState<HighlightedCode | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const { colors } = props;
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        // Without them the code stays plain, which is still the code.
        fetch(colors)
          .then((r) => (r.ok ? (r.json() as Promise<HighlightedCode>) : null))
          .then(setColored)
          .catch(() => undefined);
      },
      { rootMargin: "400px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, [colors]);
  return (
    <div ref={box} className="source-code">
      <CodeBlock title={props.title} code={colored?.code === props.source ? colored : props.source} />
    </div>
  );
}
