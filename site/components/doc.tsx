import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { CodeBlock, Footer, Link, Page, Stack, Tabs, Text, type NavGroup, type Space } from "interspan/pages";

import { examples, type ExampleName } from "@/examples";
import { CHARTS, COMPONENTS, GROUPS, hrefOf } from "./nav";
import { SiteSearch } from "./search";
import { Stage } from "./stage";
import { darkColorItems, searchItems } from "./search-index";
import { current } from "@/changelog";
import { Wordmark } from "./wordmark";
import { ldJson, NAME, REPO, SITE } from "./meta";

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
const LINKS = [
  { name: "Docs", href: "/pages/" },
  { name: "Install", href: "/pages/install/" },
  { name: "Skills", href: "/skills/" },
  { name: "Changelog", href: "/pages/changelog/" },
  { name: "GitHub", href: REPO },
  { name: "respan.ai", href: "https://respan.ai" },
];

export { COMPONENTS } from "./nav";

const COMPONENT_PAGES = new Set(["/pages/components/", ...COMPONENTS.map(hrefOf), ...CHARTS.map(hrefOf)]);

/** The docs site's shell: header, nav and footer around a page. */
export function Site(props: { path: string; nav: boolean; children: ReactNode }) {
  return (
    <Page
      brand={HOME}
      home="/"
      nav={props.nav ? { groups: GROUPS, current: props.path } : undefined}
      links={[
        { name: "Docs", href: "/pages/", current: props.path.startsWith("/pages/") && !COMPONENT_PAGES.has(props.path) },
        { name: "Components", href: "/pages/components/", current: COMPONENT_PAGES.has(props.path) },
        { name: "Skills", href: "/skills/", current: props.path.startsWith("/skills/") },
      ]}
      search={<SiteSearch items={searchItems} dark={darkColorItems} />}
      footer={
        <Footer
          note={
            <>
              Interspan {current} by{" "}
              <Link href="https://respan.ai" variant="inline">
                <Wordmark />
              </Link>
              . MIT license.
            </>
          }
          links={LINKS}
        />
      }
    >
      {props.children}
    </Page>
  );
}

/** Where a docs page sits, for search engines: Interspan, its part of the site, then the page. */
function crumbs(path: string, name: string) {
  const part = path.startsWith("/skills/")
    ? { name: "Skills", path: "/skills/" }
    : { name: "Docs", path: "/pages/" };
  const trail = [{ name: NAME, path: "/" }, part, ...(path === part.path ? [] : [{ name, path }])];
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE}${c.path}`,
    })),
  };
}

/** One docs page: the page shell, its name and its one opening line, then its sections. */
export function Doc(props: { path: string; name: string; lead: string; children: ReactNode }) {
  const data = {
    "@graph": [
      {
        "@type": "TechArticle",
        headline: props.name,
        description: props.lead,
        url: `${SITE}${props.path}`,
        isPartOf: { "@type": "WebSite", name: NAME, url: `${SITE}/` },
        publisher: { "@type": "Organization", name: "Respan", url: "https://respan.ai" },
      },
      crumbs(props.path, props.name),
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(data) }} />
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
    </>
  );
}

/** A part of a docs page under its own heading. */
export function Section(props: { name: string; id?: string; children: ReactNode }) {
  return (
    <Stack gap={24} as="section">
      <Text as="h2" size="heading" id={props.id}>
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
              <Stage kind="example">
                <Specimen />
              </Stage>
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
        <Stage kind="example">{props.good}</Stage>
        <Text size="label">Do. {props.goodNote}</Text>
      </div>
      <div>
        <Stage kind="example">{props.bad}</Stage>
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
