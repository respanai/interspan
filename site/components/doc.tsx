import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { CodeBlock, Page, Stack, Tabs, Text, type NavGroup, type Space } from "interspan/pages";

import { examples, type ExampleName } from "@/examples";
import { Wordmark } from "./wordmark";

const BRAND = { logo: <Wordmark />, href: "https://respan.ai", label: "Respan" };

/** Every component with a page of its own. */
export const COMPONENTS = [
  "Accordion",
  "Button",
  "Callout",
  "Code",
  "Contents",
  "Dialog",
  "Field",
  "Figure",
  "Figures",
  "Link",
  "List",
  "Prose",
  "Quote",
  "Rows",
  "Sidenote",
  "Table",
  "Tabs",
  "Tooltip",
];

const page = (name: string) => ({ name, href: `/pages/${name.toLowerCase()}/` });

const GROUPS: NavGroup[] = [
  {
    name: "Start",
    items: [
      { name: "Overview", href: "/pages/" },
      { name: "Install", href: "/pages/install/" },
    ],
  },
  {
    name: "Craft",
    items: [
      { name: "Rules", href: "/craft/" },
      ...["Set", "Mean", "Move", "Respond", "Hold"].map((name) => ({ name, href: `/craft/${name.toLowerCase()}/` })),
    ],
  },
  { name: "Foundations", items: ["Color", "Type", "Space", "Layout", "Motion", "Theme"].map(page) },
  {
    name: "Components",
    items: COMPONENTS.map(page),
  },
];

/** The docs site's shell: header, nav and footer around a page. */
export function Site(props: { path: string; nav: boolean; children: ReactNode }) {
  return (
    <Page brand={BRAND} home="/" name="Interspan" nav={props.nav ? { groups: GROUPS, current: props.path } : undefined}>
      {props.children}
    </Page>
  );
}

/** One docs page: the page shell, its name and its one opening line, then its sections. */
export function Doc(props: { path: string; name: string; lead: string; children: ReactNode }) {
  return (
    <Site path={props.path} nav>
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
    </Site>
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

/** A specimen on a stage, and the file that makes it. Both come from site/examples/<name>.tsx, so they cannot drift. */
export function Example(props: { name: ExampleName }) {
  const Specimen = examples[props.name];
  const source = readFileSync(join(process.cwd(), "examples", `${props.name}.tsx`), "utf8").trimEnd();
  return (
    <div className="example">
      <Tabs
        label="Example"
        variant="switch"
        tabs={[
          {
            name: "Preview",
            content: (
              <div className="example-stage">
                <Specimen />
              </div>
            ),
          },
          { name: "Code", content: <CodeBlock code={source} /> },
        ]}
      />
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

/** A color token, drawn. A click copies its variable, like the token beside it. */
export { Swatch } from "./swatch";

/** A space token, drawn at its own length. */
export function Ruler(props: { px: Space }) {
  return <div className="ruler" style={{ width: `var(--interspan-space-${props.px})` }} />;
}

/** A column of the grid, drawn. */
export function Column(props: { children: ReactNode }) {
  return <div className="column">{props.children}</div>;
}
