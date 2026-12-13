import { Code, CodeBlock, HoverCard, Link, List, Steps, Table, Text } from "interspan/pages";
import { registry, target, type RegistryItem } from "interspan/pages/registry";
import { Doc, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { examples, type ExampleName } from "@/examples";
import { current } from "@/changelog";

const LEAD = "One install, one stylesheet. The defaults are the opinions, so there is nothing to set up.";

export const metadata = docMetadata(
  "Install",
  LEAD,
  "/pages/install/",
  "Install Interspan with npm and import one stylesheet. Components, tokens and fonts work with no setup. Or copy the source with npx interspan add.",
);

const names = Object.keys(registry).filter((n) => n !== "base");
const add = (n: string) => `npx interspan add ${n}`;

// The docs page an item is shown on, where it is not the item's own name. Items without a page have no link.
const PAGES: Record<string, string | null> = { text: "type", kbd: "code", page: null, "roboto-mono": null };
const pageOf = (n: string) => (n in PAGES ? PAGES[n] : n);

// The specimen a hover shows: the item's own, else its page's overview (basic, variants, tones), else the first on its page.
const specimenOf = (n: string) => {
  const names = Object.keys(examples) as ExampleName[];
  const page = pageOf(n);
  const folder = page?.replaceAll("-", "");
  const pick = [n, "basic", "variants", "tones"].map((s) => `${folder}/${s}`).find((s) => names.includes(s as ExampleName));
  return (pick as ExampleName | undefined) ?? names.find((e) => e.startsWith(`${folder}/`));
};

/** An item's name, linked to its page. Under the pointer it shows the item itself. */
function Item(props: { name: string }) {
  const page = pageOf(props.name);
  if (!page) return <>{props.name}</>;
  const link = (
    <Link href={`/pages/${page}/`} variant="inline">
      {props.name}
    </Link>
  );
  const specimen = specimenOf(props.name);
  if (!specimen) return link;
  const Specimen = examples[specimen];
  return <HoverCard preview={<Specimen />}>{link}</HoverCard>;
}

const INSTALL = "npm i interspan";

const LAYOUT = `import "interspan/pages/style.css";

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}`;

const USE = `import { Page, Section, Text, Button } from "interspan/pages";

<Page brand={{ logo: "Acme", href: "/", label: "Acme" }} home="/">
  <Section>
    <Text size="display" as="h1">Hello</Text>
    <Button variant="primary">Start</Button>
  </Section>
</Page>`;

const ROUTER = `import NextLink from "next/link";
import { LinkProvider } from "interspan/pages";

<LinkProvider component={NextLink}>{children}</LinkProvider>`;

const FONT_LAYOUT = `import { Geist } from "next/font/google";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });

<body className={sans.variable}>{children}</body>`;

const FONT_CSS = `body {
  --interspan-font-family-sans: var(--font-sans), system-ui, sans-serif;
}`;

const RESETS = `/* Name your layers first, yours before Interspan's, so Interspan wins over your reset. */
@layer app, interspan;

@layer app {
  * {
    margin: 0;
    padding: 0;
  }
}`;

const HTML = `<link rel="stylesheet" href="node_modules/interspan/dist/style.css" />

<body class="interspan">
  <a class="interspan-button" data-variant="primary" data-size="large" href="/start">
    <span class="interspan-button-label">Start</span>
  </a>
</body>`;

export default function Page() {
  return (
    <Doc path="/pages/install/" name="Install" lead={LEAD}>
      <Section name="Requirements">
        <List variant="bullet" items={["React 19 or newer", "A bundler that loads CSS: Next.js and Vite need no config"]} />
      </Section>
      <Section name="Set up">
        <Steps hang
          items={[
            { title: "Install", content: <CodeBlock code={INSTALL} /> },
            {
              title: "Import the stylesheet",
              content: (
                <>
                  <Text size="body">Once, in the root layout. It carries the tokens, every component and both typefaces.</Text>
                  <CodeBlock title="app/layout.tsx" code={LAYOUT} />
                </>
              ),
            },
            { title: "Use it", content: <CodeBlock code={USE} /> },
          ]}
        />
        <Text size="body">
          Every prop that has an obvious answer has it already: a Button is small and secondary, Text is body, a Stack is 24 apart. Set a prop only to say something else.
        </Text>
      </Section>
      <Section name="Without Page">
        <Text size="body">
          Page and Mode carry the base: type, color and reset. Components outside them need it on an element around them, usually <Code>body</Code>: the class <Code copy>interspan</Code>.
        </Text>
      </Section>
      <Section name="Next.js links">
        <Text size="body">Links are plain anchors. For client-side navigation, hand them the router’s link once.</Text>
        <CodeBlock code={ROUTER} />
      </Section>
      <Section name="Roboto Mono">
        <Text size="body">
          Import <Code copy>interspan/pages/roboto-mono.css</Code> too, and set <Code copy>{'data-mono="roboto"'}</Code> on <Code>html</Code>.
        </Text>
      </Section>
      <Section name="Your resets">
        <Text size="body">Styles outside a layer beat Interspan’s, so an unlayered reset undoes its spacing. Put yours in a layer named before Interspan.</Text>
        <CodeBlock title="app/globals.css" code={RESETS} />
      </Section>
      <Section name="Your own font">
        <Text size="body">
          Set <Code copy>--interspan-font-family-sans</Code> on <Code>body</Code>. Inter is the default.
        </Text>
        <CodeBlock title="app/layout.tsx" code={FONT_LAYOUT} />
        <CodeBlock title="app/globals.css" code={FONT_CSS} />
      </Section>
      <Section name="Own the code">
        <Text size="body">
          To change a component itself, copy its source into your project. Files land in <Code copy>{target}</Code>, with their stylesheets; the CLI lists what to import.
        </Text>
        <CodeBlock code={add("button")} />
        <Text size="body">
          Pin a version: <Code copy={`npx interspan@${current} add button`}>{`npx interspan@${current} add button`}</Code>. Edit <Code copy>tokens.ts</Code> and <Code copy>tokens.css</Code>, and every component follows.
        </Text>
      </Section>
      <Section name="Without React">
        <Text size="body">Every component is classes and data attributes, so the stylesheet works alone.</Text>
        <CodeBlock code={HTML} />
      </Section>
      <Section name="All items">
        <Table
          columns={[{ name: "Item", nowrap: true }, { name: "Needs" }, { name: "Add", nowrap: true }]}
          rows={names.map((n) => {
            const item: RegistryItem = registry[n as keyof typeof registry];
            return [
              <Item key="item" name={n} />,
              ["base", ...(item.needs ?? [])].join(", "),
              <Code key="add" copy={add(n)}>{`add ${n}`}</Code>,
            ];
          })}
        />
        <Text size="body">
          See them in a terminal: <Code copy>npx interspan list</Code>.
        </Text>
      </Section>
    </Doc>
  );
}
