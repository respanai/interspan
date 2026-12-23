import { Code, CodeBlock, CodeGroup, HoverCard, Link, List, Steps, Table, Text } from "interspan/pages";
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

// One package per framework, the same components, props and stylesheet. The tabs remember the reader's framework.
const FRAMEWORKS = [
  { name: "React", pkg: "@interspan/react" },
  { name: "SolidJS", pkg: "@interspan/solid" },
] as const;
const SYNC = "interspan-framework";

const INSTALL = FRAMEWORKS.map((f) => ({ name: f.name, code: `npm i ${f.pkg}` }));

const LAYOUT = [
  {
    name: "React",
    code: `import "@interspan/react/style.css";

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}`,
  },
  {
    name: "SolidJS",
    code: `import "@interspan/solid/style.css";
import { Router } from "@solidjs/router";
import { FileRoutes } from "@solidjs/start/router";
import { Suspense } from "solid-js";

export default function App() {
  return (
    <Router root={(props) => <Suspense>{props.children}</Suspense>}>
      <FileRoutes />
    </Router>
  );
}`,
  },
];

const USE = FRAMEWORKS.map((f) => ({
  name: f.name,
  code: `import { Page, Section, Text, Button } from "${f.pkg}";

<Page brand={{ logo: "Acme", href: "/", label: "Acme" }} home="/">
  <Section>
    <Text size="display" as="h1">Hello</Text>
    <Button variant="primary">Start</Button>
  </Section>
</Page>`,
}));

const ROUTER = [
  {
    name: "React",
    code: `import NextLink from "next/link";
import { LinkProvider } from "@interspan/react";

<LinkProvider component={NextLink}>{children}</LinkProvider>`,
  },
  {
    name: "SolidJS",
    code: `import { A } from "@solidjs/router";
import { LinkProvider } from "@interspan/solid";

<LinkProvider component={A}>{props.children}</LinkProvider>`,
  },
];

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

const POLICY = `Content-Security-Policy:
  script-src 'self' 'nonce-{random}';
  style-src 'self';
  style-src-attr 'unsafe-inline';`;

const STRICT = `{
  "scripts": {
    "build": "interspan lint && next build"
  }
}`;

const STRICT_LAYERS = `/* Your styles between Interspan's base and its components: nothing in them can restyle a component. */
@layer theme, base, interspan.base, interspan.app, interspan.components;

@import "interspan/pages/style.css";
@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/preflight.css" layer(base);
@import "tailwindcss/utilities.css" layer(interspan.app);
@import "./app.css" layer(interspan.app);`;

const HTML = `<link rel="stylesheet" href="node_modules/@interspan/react/dist/style.css" />

<body class="interspan">
  <a class="interspan-button" data-variant="primary" data-size="large" href="/start">
    <span class="interspan-button-label">Start</span>
  </a>
</body>`;

export default function Page() {
  return (
    <Doc path="/pages/install/" name="Install" lead={LEAD}>
      <Section name="Requirements">
        <List variant="bullet" items={["React 19 or newer, or SolidJS 1.9", "A bundler that loads CSS: Next.js, Vite and SolidStart need no config"]} />
      </Section>
      <Section name="Set up">
        <Steps hang
          items={[
            { title: "Install", content: <CodeGroup label="Install" items={INSTALL} syncKey={SYNC} /> },
            {
              title: "Import the stylesheet",
              content: (
                <>
                  <Text size="body">Once, in the root layout. It carries the tokens, every component and both typefaces.</Text>
                  <CodeGroup label="Root layout" items={LAYOUT} syncKey={SYNC} />
                </>
              ),
            },
            { title: "Use it", content: <CodeGroup label="Use it" items={USE} syncKey={SYNC} /> },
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
      <Section name="Router links">
        <Text size="body">Links are plain anchors. For client-side navigation, hand them the router’s link once.</Text>
        <CodeGroup label="Router links" items={ROUTER} syncKey={SYNC} />
      </Section>
      <Section name="Roboto Mono">
        <Text size="body">
          Import <Code copy>@interspan/react/roboto-mono.css</Code> too, and set <Code copy>{'data-mono="roboto"'}</Code> on <Code>html</Code>.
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
      <Section name="Content security policy">
        <Text size="body">
          Components set a few sizes and places in a <Code>style</Code> attribute, so allow those with <Code copy>style-src-attr</Code>. If your page runs <Code copy>modeScript</Code>, give its script tag your nonce.
        </Text>
        <CodeBlock code={POLICY} />
      </Section>
      <Section name="Strict styling">
        <Text size="body">
          Optional. <Code copy>npx interspan lint</Code> fails where a stylesheet restyles a component: an Interspan class, an element a component draws, an Interspan variable, or a raw px, rem, color or duration. It also reads your components for a class that reaches into one. Run it in your build and every component stays as Interspan draws it. Nothing runs it unless you do.
        </Text>
        <CodeBlock title="package.json" code={STRICT} />
        <Text size="body">
          <Code copy>--overrides</Code> leaves your own raw values alone. A theme may still set <Code copy>--interspan-color-*</Code> for the whole app, under <Code copy>[data-theme]</Code>.
        </Text>
        <Text size="body">Name the layers in this order and the browser holds the same line: Interspan’s components win over every style in yours.</Text>
        <CodeBlock title="app/globals.css" code={STRICT_LAYERS} />
      </Section>
      <Section name="Own the code">
        <Text size="body">
          To change a component itself, copy its React source into your project. Files land in <Code copy>{target}</Code>, with their stylesheets; the CLI lists what to import.
        </Text>
        <CodeBlock code={add("button")} />
        <Text size="body">
          Pin a version: <Code copy={`npx interspan@${current} add button`}>{`npx interspan@${current} add button`}</Code>. Edit <Code copy>tokens.ts</Code> and <Code copy>tokens.css</Code>, and every component follows.
        </Text>
      </Section>
      <Section name="Without a framework">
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
