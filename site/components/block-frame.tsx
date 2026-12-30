"use client";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Button, Code, Link, Row, Segmented, Stack, Text } from "interspan/pages";
import { hrefOf, pageOf } from "./nav";
import { colorsOf } from "./code-path";
import { SourceCode } from "./source-code";

type View = "preview" | "react" | "solid";
type Width = "desktop" | "tablet" | "phone";

/**
 * A block live in a frame and its file. One row over the frame: Preview, React or SolidJS on the left; the width, the command that
 * adds it (a click copies it) and Open, to the block's page or, there, the block alone at full screen, on the right. The frame is as tall as the block at that width, so nothing scrolls inside it, and the block takes the
 * docs' light or dark and follows it. Under it, what it is made of.
 */
export function BlockFrame(props: { slug: string; name: string; react: string; solid: string; madeOf: string[]; open: { name: string; href: string } }) {
  const [view, setView] = useState<View>("preview");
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
        // The frame is as tall as the block, so the page's window-high floor would only hold the frame at its last height.
        style.textContent = ".interspan-mode-switch{display:none}.interspan-page{min-height:0}";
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
      // A hidden frame (a closed tab) lays nothing out and reads 0: keep the last real height, so it comes back at its size.
      // The height seen last is also left on the page, so a frame not yet measured opens at that height and changes once.
      const measure = () => {
        const measured = Math.ceil(doc.body.scrollHeight);
        if (measured <= 0) return;
        setHeight(measured);
        document.documentElement.style.setProperty("--block-frame-last", `${measured}px`);
      };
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
      <div className="block-frame-bar">
        <Segmented
          label={`${props.name} view`}
          value={view}
          onChange={(v) => setView(v as View)}
          options={[
            { value: "preview", label: "Preview" },
            { value: "react", label: "React" },
            { value: "solid", label: "SolidJS" },
          ]}
        />
        <Row gap={8}>
          {/* The width keeps its room while the code shows, so the row never moves. */}
          <span className="block-frame-width" data-hidden={view === "preview" ? undefined : ""}>
            <Segmented
              label="Width"
              value={width}
              onChange={(v) => setWidth(v as Width)}
              options={[
                { value: "desktop", label: "Desktop" },
                { value: "tablet", label: "Tablet" },
                { value: "phone", label: "Phone" },
              ]}
            />
          </span>
          <Code copy>{`npx interspan add ${props.slug}`}</Code>
          <Button variant="plain" href={props.open.href}>
            {props.open.name}
          </Button>
        </Row>
      </div>
      <div className="block-frame" data-view={view === "preview" ? "preview" : "code"}>
        <div className="block-frame-stage" data-width={width} style={height ? ({ "--block-frame-height": `${height}px` } as CSSProperties) : undefined}>
          <iframe ref={frame} src={`/blocks/${props.slug}/view/`} title={props.name} scrolling="no" />
        </div>
        {view === "preview" ? null : <SourceCode key={view} title={`${props.slug}.tsx`} source={props[view]} colors={colorsOf("blocks", props.slug, view)} />}
      </div>
      <Row gap={16} align="center">
        <Text size="label" tone="secondary">
          Made with
        </Text>
        {props.madeOf.map((c) => (
          <Text key={c} size="label">
            <Link href={pageOf(c) ?? hrefOf(c)} variant="inline">
              {c}
            </Link>
          </Text>
        ))}
      </Row>
    </Stack>
  );
}
