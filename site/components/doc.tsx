import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { CodeBlock, Footer, Page, Stack, Tabs, Text, type NavGroup, type Space } from "interspan/pages";

import { examples, type ExampleName } from "@/examples";
import { Wordmark } from "./wordmark";
import { GROUPS } from "./nav";
import { SiteSearch } from "./search";
import { searchItems } from "./search-index";

/** The site's own name in the header. Respan, who makes it, signs the footer. */
const HOME = {
  logo: (
    <Text as="span" size="heading">
      Interspan
    </Text>
  ),
  href: "/",
  label: "Interspan",
};
const MAKER = { logo: <Wordmark />, href: "https://respan.ai", label: "Respan" };
const FOOT: NavGroup[] = [
  {
    name: "Interspan",
    items: [
      { name: "Overview", href: "/pages/" },
      { name: "Install", href: "/pages/install/" },
      { name: "Craft", href: "/craft/" },
    ],
  },
  {
    name: "Respan",
    items: [
      { name: "respan.ai", href: "https://respan.ai" },
      { name: "Research", href: "https://respan.ai/blog/research" },
    ],
  },
];

export { COMPONENTS } from "./nav";

/** The docs site's shell: header, nav and footer around a page. */
export function Site(props: { path: string; nav: boolean; children: ReactNode }) {
  return (
    <Page
      brand={HOME}
      home="/"
      nav={props.nav ? { groups: GROUPS, current: props.path } : undefined}
      search={<SiteSearch items={searchItems} />}
      footer={<Footer brand={MAKER} groups={FOOT} note="Interspan is the Respan design system. Open source under the MIT license." />}
    >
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
