import { Code, CodeBlock, CodeGroup, HoverCard, Link, List, Steps, Table, Text } from "interspan/pages";
import { registry, target, type RegistryItem } from "interspan/pages/registry";
import { Doc, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { examples, type ExampleName } from "@/examples";
import { PACKAGES } from "@/components/packages";
import { pageOf } from "@/components/nav";
import { current } from "@/changelog";

const LEAD = "One package and one stylesheet. Every component works as it comes.";

export const metadata = docMetadata(
  "Install",
  LEAD,
  "/pages/install/",
  "Install Interspan with npm and import one stylesheet. Components, tokens and fonts work with no setup. Or copy the source with npx interspan add.",
);

const names = Object.keys(registry).filter((n) => n !== "base");
const add = (n: string) => `npx interspan add ${n}`;

// The specimen a hover shows: the item's own, else its page's overview (basic, variants, tones), else the first on its page.
const specimenOf = (n: string) => {
  const names = Object.keys(examples) as ExampleName[];
  const page = pageOf(n);
  const folder = page?.replace("/pages/", "").replace(/[-/]/g, "");
  const pick = [n, "basic", "variants", "tones"].map((s) => `${folder}/${s}`).find((s) => names.includes(s as ExampleName));
  return (pick as ExampleName | undefined) ?? names.find((e) => e.startsWith(`${folder}/`));
};

/** An item's name, linked to its page. Under the pointer it shows the item itself. */
function Item(props: { name: string }) {
  const page = pageOf(props.name);
  if (!page) return <>{props.name}</>;
  const link = (
    <Link href={page} variant="inline">
      {props.name}
    </Link>
  );
  const specimen = specimenOf(props.name);
  if (!specimen) return link;
  const Specimen = examples[specimen];
  return <HoverCard preview={<Specimen />}>{link}</HoverCard>;
}

// The same components, props and stylesheet for each framework. The tabs remember the reader's choice.
const { react, solid } = PACKAGES;
const SYNC = "interspan-framework";

const INSTALL = [
  { name: "Next.js", code: react.install },
  { name: "Vite", code: react.install },
  { name: "SolidStart", code: solid.install },
];

const LAYOUT = [
  {
    name: "Next.js",
    code: `// app/layout.tsx
import "${react.style}";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}`,
  },
  {
    name: "Vite",
    code: `// src/main.tsx
import "${react.style}"; // in place of "./index.css"
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);`,
  },
  {
    name: "SolidStart",
    code: `// src/app.tsx
import "${solid.style}"; // in place of "./app.css"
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

const use = (file: string, entry: string) => `// ${file}
import { Button, Page, Row, Section, Stack, Text } from "${entry}";

export default function Home() {
  return (
    <Page brand={{ logo: "Acme", href: "/", label: "Acme" }} home="/">
      <Section>
        <Stack gap={24}>
          <Text size="display" as="h1">Hello</Text>
          <Row>
            <Button variant="primary">Start</Button>
          </Row>
        </Stack>
      </Section>
    </Page>
  );
}`;

const USE = [
  { name: "Next.js", code: use("app/page.tsx", react.entry) },
  { name: "Vite", code: use("src/App.tsx", react.entry) },
  { name: "SolidStart", code: use("src/routes/index.tsx", solid.entry) },
];

const ROUTER = [
  {
    name: "Next.js",
    code: `// app/router-links.tsx
"use client";
import NextLink from "next/link";
import type { ReactNode } from "react";
import { LinkProvider } from "${react.entry}";

// Then wrap the layout's children: <body><RouterLinks>{children}</RouterLinks></body>
export function RouterLinks({ children }: { children: ReactNode }) {
  return <LinkProvider component={NextLink}>{children}</LinkProvider>;
}`,
  },
  {
    name: "Vite",
    code: `// src/router-links.tsx
import type { ComponentProps, ReactNode } from "react";
import { Link } from "react-router";
import { LinkProvider } from "${react.entry}";

const RouterLink = ({ href = "", ...rest }: ComponentProps<"a">) => <Link to={href} {...rest} />;

export function RouterLinks({ children }: { children: ReactNode }) {
  return <LinkProvider component={RouterLink}>{children}</LinkProvider>;
}`,
  },
  {
    name: "SolidStart",
    code: `// src/app.tsx
import { A } from "@solidjs/router";
import { LinkProvider } from "${solid.entry}";

<Router root={(props) => (
  <LinkProvider component={A}>
    <Suspense>{props.children}</Suspense>
  </LinkProvider>
)}>`,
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
        <List variant="bullet" items={["React 19 or newer, or SolidJS 1.9", "Next.js, Vite or SolidStart, or another bundler that loads CSS"]} />
      </Section>
      <Section name="Set up">
        <Steps hang
          items={[
            {
              title: "Install",
              content: (
                <>
                  <CodeGroup label="Install" items={INSTALL} syncKey={SYNC} />
                  <Text size="body">
                    The SolidJS package is not on npm yet, so it installs from its GitHub release. It takes SolidJS 1.9, which SolidStart uses. A new Vite project comes with SolidJS 2, which it does not support.
                  </Text>
                </>
              ),
            },
            {
              title: "Import the stylesheet",
              content: (
                <>
                  <Text size="body">Once, at the root. It carries the tokens, every component and both typefaces.</Text>
                  <Text size="body">
                    Take out the stylesheet your starter came with. Vite’s <Code>index.css</Code> centers the page and changes its headings. To keep your own styles, see{" "}
                    <Link href="#your-resets" variant="inline">
                      Your resets
                    </Link>
                    .
                  </Text>
                  <CodeGroup label="Root layout" items={LAYOUT} syncKey={SYNC} />
                </>
              ),
            },
            { title: "Use it", content: <CodeGroup label="Use it" items={USE} syncKey={SYNC} /> },
          ]}
        />
        <Text size="body">
          Defaults cover the common case: a Button is small and secondary, Text is body size, and a Stack leaves 24px between its children.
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
      <Section name="Content in lists">
        <Text size="body">
          In SolidJS, pass a function where an item holds a form or anything with its own state: <Code copy>{"content: () => <Field … />"}</Code>. It is drawn once and kept while the list around it changes. Tabs, Accordion, Steps, ToolChain and a Table row’s detail take one.
        </Text>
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
        <Text size="body">
          <Code copy>--words</Code> also flags words joined by a dot or a bar in what people read, such as “Paid · 3 days ago”. {/* interspan-lint-ok */} Use a comma, or a line of its own.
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
