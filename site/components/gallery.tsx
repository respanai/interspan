"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { examples, type ExampleName } from "@/examples";

/** Each component shown by its first example. */
const PICK: Record<string, ExampleName> = {
  Button: "button/variants", Link: "link/variants", Callout: "callout/tones", List: "list/bullet", Code: "code/block",
  Page: "page/header", LineChart: "linechart/basic", AreaChart: "areachart/stacked", BarChart: "barchart/basic",
  Sparkline: "sparkline/table", Stat: "stat/row", Meter: "meter/basic",
  Writing: "writing/post", Dropzone: "dropzone/upload", FileGrid: "filegrid/library", Heading: "heading/page", Video: "video/clip", Inspector: "inspector/docked", AppFrame: "appframe/board", AgentWorkspace: "agentworkspace/basic", Form: "form/sign-in", Stepper: "stepper/calculator",
};
/** Controls keep their own width; everything else takes the frame's width. */
const NATURAL = new Set(["FileButton", "Button", "Link", "Checkbox", "Switch", "RadioGroup", "Segmented", "OneTimeCode", "Breadcrumb", "Command", "Dialog", "Tooltip", "LinkRow", "Pager", "Avatar", "ModeSwitch", "WorkTag"]);

/** These are laid out for a line of text, so they are set on one and scaled down, as a picture of the real thing. */
const WIDE = new Set(["FileGrid", "Dropzone", "Writing", "Page", "Steps", "Sidenote", "Clauses", "Figures", "Rows", "Tiles"]);

const exampleOf = (name: string) => PICK[name] ?? (`${name.toLowerCase()}/basic` as ExampleName);

/** The specimen at its own size when it fits, scaled down to fit when it does not. Hidden until measured, so it never jumps. */
export function GalleryFrame(props: { name: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  useLayoutEffect(() => {
    const f = frame.current;
    const b = box.current;
    if (!f || !b) return;
    const fit = () => {
      const room = parseFloat(getComputedStyle(f).paddingTop) * 2;
      const fits = Math.min((f.clientWidth - room) / b.scrollWidth, (f.clientHeight - room) / b.scrollHeight);
      setScale(fits > 0.99 ? 1 : fits);
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(f);
    watch.observe(b);
    return () => watch.disconnect();
  }, []);
  const Specimen = examples[exampleOf(props.name)];
  return (
    <div ref={frame} className="gallery-frame" inert>
      <div
        ref={box}
        className="gallery-specimen"
        data-width={NATURAL.has(props.name) ? "natural" : WIDE.has(props.name) ? "line" : undefined}
        style={{ scale: scale ?? 1, visibility: scale === null ? "hidden" : undefined }}
      >
        <Specimen />
      </div>
    </div>
  );
}
