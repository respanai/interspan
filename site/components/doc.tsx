import { Children, Fragment, isValidElement, type ReactNode } from "react";
import { PageActions } from "interspan/docs";
import { Contents, Heading, Link, Page, Stack, Tabs, Text, type NavGroup, type Space } from "interspan/pages";

import { examples, type ExampleName } from "@/examples";
import { CHARTS, COMPONENTS, GROUPS, hrefOf } from "./nav";
import { Section, slug } from "./section";
import { Source, SOURCE_SECTIONS } from "./source";
import { SourceCode } from "./source-code";
import { colorsOf, type Framework } from "./code-path";
import { sourceOf } from "./sources";
import { SiteSearch } from "./search";
import { Stage } from "./stage";
import { darkColorItems, searchItems } from "./search-index";
import { current } from "@/changelog";
import { GitHubMark } from "./github-mark";
import { Wordmark } from "./wordmark";
import { ldJson, markdownOf, NAME, REPO, SITE } from "./meta";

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
export { Part, Section } from "./section";

const COMPONENT_PAGES = new Set(["/pages/components/", ...COMPONENTS.map(hrefOf), ...CHARTS.map(hrefOf)]);

/** The docs site's shell: header, nav and footer around a page. */
export function Site(props: { path: string; nav: boolean; parts?: string[]; children: ReactNode }) {
  return (
    <Page
      brand={HOME}
      home="/"
      modeSwitch
      maker={{ logo: <Wordmark />, href: "https://respan.ai", label: "Respan" }}
      nav={props.nav ? { groups: GROUPS, current: props.path } : undefined}
      rail={
        props.parts && props.parts.length > 1
          ? { width: "narrow", content: <Contents rail items={props.parts.map((name) => ({ name, href: `#${slug(name)}` }))} /> }
          : undefined
      }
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
            </Link>
            , MIT license, by the team behind{" "}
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
export function Doc(props: {
  path: string;
  name: string;
  lead: string;
  parts?: string[];
  /** The examples need the page's whole width (a toolbar, a board), so no list of sections stands beside them. */
  wide?: boolean;
  children: ReactNode;
}) {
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
      <Site path={props.path} nav parts={props.wide ? undefined : (props.parts ?? sectionsOf(props.children))}>
        <Stack gap={64}>
          <header>
            <Heading title={props.name} description={props.lead} actions={<PageActions markdown={markdownOf(props.path)} url={`${SITE}${props.path}`} />} />
          </header>
          {props.children}
        </Stack>
      </Site>
    </>
  );
}

/** The page's sections, for the list beside the text. A page that draws its sections in a component of its own names them itself. */
function sectionsOf(children: ReactNode): string[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ name?: string; children?: ReactNode }>(child)) return [];
    if (child.type === Section) return [child.props.name ?? ""];
    if (child.type === Source) return SOURCE_SECTIONS;
    return child.type === Fragment ? sectionsOf(child.props.children) : [];
  });
}

/** A specimen on a stage, and the file that makes it, for React and for SolidJS. All come from site/examples/<name>.tsx, so they cannot drift. */
export function Example(props: { name: ExampleName }) {
  const Specimen = examples[props.name];
  const code = (framework: Framework) => <SourceCode source={sourceOf("examples", props.name, framework)} colors={colorsOf("examples", props.name, framework)} />;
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
          { name: "React", content: code("react") },
          { name: "SolidJS", content: code("solid") },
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
