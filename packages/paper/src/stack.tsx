import type { ReactNode } from "react";

export type Space = 4 | 8 | 16 | 24 | 40 | 64 | 104 | 168;

/** Things one under another, a step of the scale apart. */
export function Stack(props: { gap: Space; as?: "div" | "section" | "header" | "main"; children: ReactNode }) {
  const Tag = props.as ?? "div";
  return (
    <Tag className="paper-stack" data-gap={props.gap}>
      {props.children}
    </Tag>
  );
}

/** Things side by side, a step of the scale apart. They wrap when the line is full. */
export function Row(props: {
  gap: Space;
  align: "center" | "baseline" | "start";
  spread?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="paper-row" data-gap={props.gap} data-align={props.align} data-spread={props.spread ? "" : undefined}>
      {props.children}
    </div>
  );
}
