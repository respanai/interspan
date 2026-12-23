"use client";
import { useEffect, useRef, useState } from "react";
import { CodeBlock, Link, Tabs, Text, type HighlightedCode } from "interspan/pages";

/** A file to show: where its colored code is, where it is on GitHub, and how many lines hold its place until it is here. */
export type SourceFile = { name: string; href: string; github: string; lines: number };

/** How far below the screen the section can be when its code is fetched, so it is here before the reader is. */
const NEAR = "1500px";

/** A component's files, one to a tab. Their code comes when the reader is near, and takes the room it was given. */
export function SourceTabs(props: { files: SourceFile[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [code, setCode] = useState<Record<string, HighlightedCode | "failed">>({});
  const { files } = props;
  useEffect(() => {
    if (!root.current) return;
    const get = async (href: string): Promise<HighlightedCode | "failed"> => {
      try {
        const response = await fetch(href);
        return response.ok ? ((await response.json()) as HighlightedCode) : "failed";
      } catch {
        return "failed";
      }
    };
    const load = async ({ href }: SourceFile) => {
      const found = await get(href);
      setCode((now) => ({ ...now, [href]: found }));
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        near.disconnect();
        files.forEach((file) => void load(file));
      },
      { rootMargin: NEAR },
    );
    near.observe(root.current);
    return () => near.disconnect();
  }, [files]);

  const show = (file: SourceFile) => {
    const found = code[file.href];
    if (found === "failed") {
      return (
        <Text size="body">
          The code didn’t load. <Link variant="inline" href={file.github}>Read it on GitHub</Link>
        </Text>
      );
    }
    return found ? <CodeBlock key="code" code={found} /> : <CodeBlock key="room" code={Array(file.lines).fill(" ").join("\n")} />;
  };
  return (
    <div ref={root}>
      <Tabs label="Source" variant="switch" tabs={files.map((file) => ({ name: file.name, content: show(file) }))} />
    </div>
  );
}
