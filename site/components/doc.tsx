import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import { CodeBlock, Link, Page, Stack, Tabs, Text, type NavGroup, type Space } from "interspan/pages";

import { highlight } from "interspan/highlight";
import { examples, type ExampleName } from "@/examples";
import { CHARTS, COMPONENTS, GROUPS, hrefOf } from "./nav";
import { SiteSearch } from "./search";
import { Stage } from "./stage";
import { darkColorItems, searchItems } from "./search-index";
import { current } from "@/changelog";
import { GitHubMark } from "./github-mark";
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

export { COMPONENTS } from "./nav";

const COMPONENT_PAGES = new Set(["/pages/components/", ...COMPONENTS.map(hrefOf), ...CHARTS.map(hrefOf)]);

/** The docs site's shell: header, nav and footer around a page. */
export function Site(props: { path: string; nav: boolean; children: ReactNode }) {
  return (
    <Page
      brand={HOME}
      home="/"
      modeSwitch
      maker={{ logo: <Wordmark />, href: "https://respan.ai", label: "Respan" }}
      nav={props.nav ? { groups: GROUPS, current: props.path } : undefined}
      links={[
        { name: "Docs", href: "/pages/", current: props.path.startsWith("/pages/") && !COMPONENT_PAGES.has(props.path) },
        { name: "Components", href: "/pages/components/", current: COMPONENT_PAGES.has(props.path) },
        { name: "Blocks", href: "/blocks/", current: props.path.startsWith("/blocks/") },
        { name: "Create", href: "/create/", current: props.path === "/create/" },
        { name: "Skills", href: "/skills/", current: props.path.startsWith("/skills/") },
      ]}
      social={[{ name: "GitHub", href: REPO, icon: <GitHubMark /> }]}
      search={<SiteSearch items={searchItems} dark={darkColorItems} />}
      footer={{
        // The home page reads to its end; every other page holds the line at the window's foot.
        position: props.path === "/" ? "end" : "fixed",
        note: (
          <>
            <Link href="/pages/changelog/" variant="inline">
              {current}
            </Link>{" "}
            · MIT license · Made by Respan, the team behind{" "}
            <Link href="https://respan.ai/span-03" variant="inline">
              Span-03
            </Link>
          </>
        ),
      }}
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
            <Text size="lead" tone="secondary">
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
export async function Example(props: { name: ExampleName }) {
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
          { name: "Code", content: <CodeBlock code={await highlight(source, "tsx")} /> },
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
        <Text size="label" tone="secondary">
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
