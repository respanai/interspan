import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CodeBlock, Steps, Table, Code, Text } from "interspan/pages";
import { highlight } from "interspan/highlight";
import { Doc, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";

const LEAD = "A folder of Markdown as a docs site, on Next.js.";

export const metadata = docMetadata(
  "Docs sites",
  LEAD,
  "/pages/docs-sites/",
  "Turn a folder of Markdown into a docs site on Next.js with interspan/docs: sidebar, search, contents and API reference pages.",
);

const SUMMARY = `# Contents

## Start

- [Introduction](README.md)
- [Install](install.md)

## Guides

- [Send an event](guides/events.md)`;

const INSTALL = "npm install interspan @mdx-js/mdx remark-gfm rehype-slug shiki";

const CACHED = `export default async function Page(props: Props) {
  "use cache";`;

const API = `import type { OpenApiDocument } from "interspan/docs";
import spec from "@/openapi.json";

<DocsPage
  title="Send an event"
  content={content}
  api={{
    spec: spec as unknown as OpenApiDocument,
    endpoint: { method: "post", path: "/v1/events" },
    server: "https://api.acme.com",
  }}
/>`;

/** The files of the site in site/samples/docs-site, built as written. */
const file = async (path: string) => {
  const code = readFileSync(join(process.cwd(), "samples/docs-site", path), "utf8").trimEnd();
  return <CodeBlock title={path} code={await highlight(code, "tsx")} />;
};

const PARTS: [string, string][] = [
  ["Steps, Step", "A numbered list of steps, each with a title"],
  ["Tabs, Tab", "One thing several ways. Tabs of code keep the reader’s choice on every page."],
  ["Note, Tip, Warning", "A callout"],
  ["AccordionGroup, Accordion", "Questions that open"],
  ["Cards, Card", "Links to other pages"],
  ["Frame", "A picture with a caption"],
];

export default async function Page() {
  return (
    <Doc path="/pages/docs-sites/" name="Docs sites" lead={LEAD}>
      <Section name="Set up">
        <Steps
          items={[
            { title: "Install", content: <CodeBlock code={INSTALL} /> },
            {
              title: "List the pages",
              content: (
                <>
                  <Text size="body">Put the Markdown in docs. SUMMARY.md is the sidebar: a heading is a group, a line is a page.</Text>
                  <CodeBlock title="docs/SUMMARY.md" code={SUMMARY} />
                </>
              ),
            },
            { title: "Read them", content: await file("lib/docs.ts") },
            { title: "Load the styles", content: await file("app/layout.tsx") },
            { title: "Add the frame", content: await file("app/docs/layout.tsx") },
            { title: "Add the page", content: await file("app/docs/[[...slug]]/page.tsx") },
          ]}
        />
        <Text size="body">With cacheComponents on, as in a new Next.js app, start the page with <Code>{`"use cache"`}</Code>:</Text>
        <CodeBlock code={CACHED} />
      </Section>
      <Section name="In Markdown">
        <Text size="body">Plain Markdown works as it is. A page can also use these:</Text>
        <Table
          columns={[{ name: "Part", nowrap: true }, { name: "Use" }]}
          rows={PARTS.map(([name, use]) => [
            <Code key="n">{name}</Code>,
            use,
          ])}
        />
      </Section>
      <Section name="API reference">
        <Text size="body">Give DocsPage an endpoint of an OpenAPI file. It lists the parameters and responses, and stands a panel beside them that sends the request. Samples say YOUR_API_KEY until a reader types one; set x-placeholder on a security scheme for other words.</Text>
        <CodeBlock code={API} />
      </Section>
      <Section name="Copy page">
        <Text size="body">PageActions copies the page as Markdown and opens it in Claude or ChatGPT. Pass it to DocsPage as actions.</Text>
        <Props
          of="docs/PageActions"
          rows={[
            ["markdown", "The address of the page’s Markdown on this site"],
            ["url", "The page’s public address, which a chat reads"],
          ]}
        />
      </Section>
      <Section name="Props">
        <Part name="DocsShell">
          <Props
            of="docs/DocsShell"
            rows={[
              ["brand", "The logo, where it leads and its label"],
              ["name", "The word beside the logo"],
              ["sets", "The docs’ tabs: key, name and href. One set shows no tab."],
              ["data", "What shellData returns"],
              ["footer", "As on Page"],
            ]}
          />
        </Part>
        <Part name="DocsPage">
          <Props
            of="docs/DocsPage"
            rows={[
              ["title", "The page’s name"],
              ["content", "The compiled page, given docsComponents()"],
              ["previous, next", "The pages before and after: href and title"],
              ["socials", "The site’s places elsewhere, at the page’s end"],
              ["prose", "false for a page that lays out its own parts, such as a changelog", "true"],
            ]}
          />
        </Part>
        <Part name="docsComponents">
          <Shape
            name="Option"
            rows={[
              ["href", "Turns a link in the text into an address"],
              ["image", "Changes an image’s attributes, such as its address on a CDN"],
              ["highlight", "Colors code: highlight from interspan/highlight"],
              ["diagram", "Draws mermaid fences: drawDiagram from interspan/diagram"],
            ]}
          />
        </Part>
        <Part name="A docs set">
          <Shape
            name="Field"
            rows={[
              ["key, name, href", "What it is called and where its tab leads", "Required"],
              ["nodes", "Its pages and folders, as readSummary returns them", "Required"],
              ["menu", "folders open and close, groups show every page, sections show one folder at a time", "folders"],
            ]}
          />
        </Part>
      </Section>
    </Doc>
  );
}
