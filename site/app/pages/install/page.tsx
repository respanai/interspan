import { Code, CodeBlock, HoverCard, Link, List, Steps, Table, Text } from "interspan/pages";
import { registry, target, type RegistryItem } from "interspan/pages/registry";
import { Doc, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { examples, type ExampleName } from "@/examples";
import { current } from "@/changelog";

const LEAD = "One file and one stylesheet per component, copied into your project.";

export const metadata = docMetadata(
  "Install",
  LEAD,
  "/pages/install/",
  "Add Interspan components to a React project with npx interspan add. Base, fonts, styles and versioned installs.",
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
  return <HoverCard content={<Specimen />}>{link}</HoverCard>;
}

const LAYOUT = `import "@/${target}/fonts.css";
import "@/${target}/tokens.css";
import "@/${target}/styles/base.css";
import "@/${target}/styles/button.css";

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body className="interspan">{children}</body>
    </html>
  );
}`;

const FONT_LAYOUT = `import { Geist } from "next/font/google";

const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });

<body className={\`\${sans.variable} interspan\`}>{children}</body>`;

const FONT_CSS = `body {
  --interspan-font-family-sans: var(--font-sans), system-ui, sans-serif;
}`;

const HTML = `<link rel="stylesheet" href="${target}/tokens.css" />
<link rel="stylesheet" href="${target}/styles/base.css" />
<link rel="stylesheet" href="${target}/styles/button.css" />
<link rel="stylesheet" href="${target}/styles/text.css" />

<body class="interspan">
  <a class="interspan-button" data-variant="primary" data-size="large" href="/start">
    <span class="interspan-button-label">Start</span>
  </a>
  <p class="interspan-text" data-size="label" data-tone="muted">12 min ago</p>
</body>`;

const RESETS = `/* Name your layers first, yours before Interspan's, so Interspan wins over your reset. */
@layer app, interspan;

@layer app {
  * {
    margin: 0;
    padding: 0;
  }
}`;

const USE = `import { Button } from "@/${target}/button";

<Button size="small" variant="primary">Save</Button>`;

export default function Page() {
  return (
    <Doc path="/pages/install/" name="Install" lead={LEAD}>
      <Section name="Requirements">
        <List variant="bullet" items={["React 19 or newer", "A bundler that loads CSS (Next.js, Vite, Remix)", "Plain CSS. No runtime."]} />
      </Section>
      <Section name="Set up">
        <Steps
          items={[
            {
              title: "Add the base",
              content: (
                <>
                  <Text size="body">Tokens, typefaces and reset. Any component adds them too. The files come from the package, so nothing else is installed.</Text>
                  <CodeBlock code={add("base")} />
                </>
              ),
            },
            {
              title: "Add the fonts",
              content: (
                <Text size="body">
                  Unzip <Link href="/fonts/RespanMono.zip" variant="inline">Respan Mono</Link> into <Code copy>public/fonts/respan-mono</Code>. For Roboto Mono instead, add <Code copy={add("roboto-mono")}>roboto-mono</Code> and set <Code copy>{'data-mono="roboto"'}</Code> on <Code>html</Code>.
                </Text>
              ),
            },
            {
              title: "Add a component",
              content: (
                <>
                  <CodeBlock code={add("button")} />
                  <Text size="body">
                    Files land in <Code copy>{target}</Code>. Without the CLI, copy them from any component’s Source.
                  </Text>
                </>
              ),
            },
            {
              title: "Load the styles",
              content: (
                <>
                  <Text size="body">
                    Once, in the root layout. Add the <Code copy>interspan</Code> class to <Code>body</Code>. Import the stylesheet of each item you add from <Code copy>{`${target}/styles`}</Code>; the CLI lists them.
                  </Text>
                  <CodeBlock code={LAYOUT} />
                </>
              ),
            },
            // The cascade layers note goes here, after the styles step.
            { title: "Use it", content: <CodeBlock code={USE} /> },
          ]}
        />
      </Section>
      <Section name="Your resets">
        <Text size="body">Styles outside a layer beat Interspan’s, so an unlayered reset undoes its spacing. Put yours in a layer named before Interspan.</Text>
        <CodeBlock title="app/globals.css" code={RESETS} />
      </Section>
      <Section name="Pin a version">
        <CodeBlock code={`npx interspan@${current} add button`} />
        <Text size="body">A version always copies the same code. Without one, latest.</Text>
      </Section>
      <Section name="Make it yours">
        <Text size="body">
          Edit <Code copy>tokens.ts</Code> and <Code copy>tokens.css</Code>. Every component follows.
        </Text>
      </Section>
      <Section name="Without React">
        <Text size="body">Every component is classes and data attributes, so the CSS works alone.</Text>
        <CodeBlock code={HTML} />
      </Section>
      <Section name="Your own font">
        <Text size="body">
          Set <Code copy>--interspan-font-family-sans</Code> on <Code>body</Code> or any element around <Code>.interspan</Code>. Inter is the default.
        </Text>
        <CodeBlock title="app/layout.tsx" code={FONT_LAYOUT} />
        <CodeBlock title="app/globals.css" code={FONT_CSS} />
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
