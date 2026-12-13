"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { CodeBlock, Link, Picker, Row, Stack, Tabs, Text } from "interspan/pages";
import { hrefOf } from "./nav";

type Width = "desktop" | "phone";

/**
 * A block live in a frame, as wide as a desktop or a phone, and its file. The frame is as tall as the block, so nothing
 * scrolls inside it, and the block takes the docs' light or dark and follows it when it changes. Under it, what it is made of.
 */
export function BlockFrame(props: { slug: string; name: string; source: string; madeOf: string[] }) {
  const [width, setWidth] = useState<Width>("desktop");
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  useLayoutEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    let observers: (ResizeObserver | MutationObserver)[] = [];
    const attach = () => {
      observers.forEach((o) => o.disconnect());
      const doc = iframe.contentDocument;
      if (!doc?.body) return;
      const root = doc.documentElement;
      // One mode switch on screen, the docs' own: the block's is hidden here, and shows when the block opens alone.
      if (!doc.getElementById("block-frame-embed")) {
        const style = doc.createElement("style");
        style.id = "block-frame-embed";
        style.textContent = ".interspan-mode-switch{display:none}";
        doc.head.append(style);
      }
      // The docs' mode, now and whenever it changes.
      const follow = () => {
        const mode = document.documentElement.dataset.mode;
        if (mode && root.dataset.mode !== mode) root.dataset.mode = mode;
      };
      follow();
      const mode = new MutationObserver(follow);
      mode.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
      // The block's own height, as it lays out at this width.
      const measure = () => setHeight(Math.ceil(doc.body.scrollHeight));
      measure();
      const size = new ResizeObserver(measure);
      size.observe(doc.body);
      observers = [mode, size];
    };
    attach();
    iframe.addEventListener("load", attach);
    return () => {
      iframe.removeEventListener("load", attach);
      observers.forEach((o) => o.disconnect());
    };
  }, []);
  return (
    <Stack gap={16}>
      <div className="block-frame">
        {/* The width sits at the end of the Preview and Code row. */}
        <div className="block-frame-width">
          <Picker
            kind="one"
            label="Width"
            hideLabel
            value={width}
            onChange={(v) => setWidth(v as Width)}
            options={[
              { value: "desktop", label: "Desktop" },
              { value: "phone", label: "Phone" },
            ]}
          />
        </div>
        <Tabs
          label={`${props.name} view`}
          variant="switch"
          tabs={[
            {
              name: "Preview",
              content: (
                <div className="block-frame-stage" data-width={width} style={height ? ({ "--block-frame-height": `${height}px` } as CSSProperties) : undefined}>
                  <iframe ref={frame} src={`/blocks/${props.slug}/view/`} title={props.name} scrolling="no" />
                </div>
              ),
            },
            { name: "Code", content: <CodeBlock title={`${props.slug}.tsx`} code={props.source} /> },
          ]}
        />
      </div>
      <Row gap={16} align="center">
        <Text size="label" tone="soft">
          Made with
        </Text>
        {props.madeOf.map((c) => (
          <Text key={c} size="label">
            <Link href={hrefOf(c)} variant="inline">
              {c}
            </Link>
          </Text>
        ))}
      </Row>
    </Stack>
  );
}
