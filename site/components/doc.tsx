import type { ReactNode } from "react";
import { CodeBlock, Frame, Stack, Text, type ColorName, type NavGroup, type Space } from "@respan/paper";

const GROUPS: NavGroup[] = [
  {
    name: "Design",
    items: [
      { name: "Systems", href: "/" },
      { name: "Paper", href: "/paper/" },
    ],
  },
  {
    name: "Foundations",
    items: [
      { name: "Color", href: "/paper/color/" },
      { name: "Type", href: "/paper/type/" },
      { name: "Space", href: "/paper/space/" },
    ],
  },
  {
    name: "Components",
    items: [
      { name: "Button", href: "/paper/button/" },
      { name: "Link", href: "/paper/link/" },
      { name: "Table", href: "/paper/table/" },
      { name: "Code", href: "/paper/code/" },
    ],
  },
];

/** One docs page: the frame, the page's name and its one opening line, then its sections. */
export function Doc(props: { path: string; name: string; lead: string; children: ReactNode }) {
  return (
    <Frame home="/" name="Design" groups={GROUPS} current={props.path}>
      <Stack gap={64}>
        <Stack gap={24} as="header">
          <Text as="h1" size="head">
            {props.name}
          </Text>
          <Text size="lead" tone="gray">
            {props.lead}
          </Text>
        </Stack>
        {props.children}
      </Stack>
    </Frame>
  );
}

/** A part of a page under its own heading. */
export function Section(props: { name: string; children: ReactNode }) {
  return (
    <Stack gap={24} as="section">
      <Text as="h2" size="sub">
        {props.name}
      </Text>
      {props.children}
    </Stack>
  );
}

/** A live component on a stage, with the code that makes it directly under. */
export function Example(props: { code?: string; stack?: boolean; children: ReactNode }) {
  return (
    <div>
      <div className="example-stage" data-stack={props.stack ? "" : undefined}>
        {props.children}
      </div>
      {props.code ? <CodeBlock code={props.code} /> : null}
    </div>
  );
}

/** A right use beside a wrong one, each a real example with one line under it. */
export function Pair(props: { good: ReactNode; goodNote: string; bad: ReactNode; badNote: string }) {
  return (
    <div className="pair">
      <div>
        <div className="example-stage">{props.good}</div>
        <Text size="label">Do. {props.goodNote}</Text>
      </div>
      <div>
        <div className="example-stage">{props.bad}</div>
        <Text size="label" tone="gray">
          Don’t. {props.badNote}
        </Text>
      </div>
    </div>
  );
}

/** A color token, drawn. */
export function Swatch(props: { name: ColorName }) {
  return <div className="swatch" style={{ background: `var(--paper-${props.name})` }} />;
}

/** A space token, drawn at its own length. */
export function Ruler(props: { px: Space }) {
  return <div className="ruler" style={{ width: `var(--paper-space-${props.px})` }} />;
}
