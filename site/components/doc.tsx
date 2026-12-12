import type { ReactNode } from "react";
import { CodeBlock, Page, Stack, Text, type ColorName, type NavGroup, type Space } from "@respan/paper";

const page = (name: string) => ({ name, href: `/paper/${name.toLowerCase()}/` });

const GROUPS: NavGroup[] = [
  {
    name: "Design",
    items: [
      { name: "Systems", href: "/" },
      { name: "Paper", href: "/paper/" },
      { name: "Install", href: "/paper/install/" },
    ],
  },
  { name: "Foundations", items: ["Color", "Type", "Space", "Layout", "Theme"].map(page) },
  {
    name: "Components",
    items: ["Accordion", "Button", "Callout", "Code", "Contents", "Dialog", "Field", "Figure", "Link", "List", "Prose", "Quote", "Rows", "Table", "Tabs"].map(page),
  },
];

/** One docs page: the page shell, its name and its one opening line, then its sections. */
export function Doc(props: { path: string; name: string; lead: string; children: ReactNode }) {
  return (
    <Page home="/" name="Design" groups={GROUPS} current={props.path}>
      <Stack gap={64}>
        <Stack gap={24} as="header">
          <Text as="h1" size="display">
            {props.name}
          </Text>
          <Text size="lead" tone="soft">
            {props.lead}
          </Text>
        </Stack>
        {props.children}
      </Stack>
    </Page>
  );
}

/** A part of a docs page under its own heading. */
export function Section(props: { name: string; children: ReactNode }) {
  return (
    <Stack gap={24} as="section">
      <Text as="h2" size="heading">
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
        <Text size="label" tone="soft">
          Don’t. {props.badNote}
        </Text>
      </div>
    </div>
  );
}

/** A color token, drawn. */
export function Swatch(props: { name: ColorName }) {
  return <div className="swatch" style={{ background: `var(--paper-color-${props.name})` }} />;
}

/** A space token, drawn at its own length. */
export function Ruler(props: { px: Space }) {
  return <div className="ruler" style={{ width: `var(--paper-space-${props.px})` }} />;
}

/** A column of the grid, drawn. */
export function Column(props: { children: ReactNode }) {
  return <div className="column">{props.children}</div>;
}
