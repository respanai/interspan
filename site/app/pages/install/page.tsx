import { Code, CodeBlock, HoverCard, Link, List, Table, Text } from "interspan/pages";
import { registry, site, target, type RegistryItem } from "interspan/pages/registry";
import { Doc, Section } from "@/components/doc";
import { examples, type ExampleName } from "@/examples";
import { current } from "@/changelog";

export const metadata = { title: "Install" };

const names = Object.keys(registry).filter((n) => n !== "base");
const add = (n: string) => `npx shadcn@latest add ${site}/r/${n}.json`;

// The docs page an item is shown on, where it is not the item's own name. Items without a page have no link.
const PAGES: Record<string, string | null> = { text: "type", kbd: "code", page: null };
const pageOf = (n: string) => (n in PAGES ? PAGES[n] : n);

// The specimen a hover shows: the item's own, else its page's overview (basic, variants, tones), else the first on its page.
const specimenOf = (n: string) => {
  const names = Object.keys(examples) as ExampleName[];
  const page = pageOf(n);
  const pick = [n, "basic", "variants", "tones"].map((s) => `${page}/${s}`).find((s) => names.includes(s as ExampleName));
  return (pick as ExampleName | undefined) ?? names.find((e) => e.startsWith(`${page}/`));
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

const USE = `import { Button } from "@/${target}/button";

<Button size="small" variant="primary">Save</Button>`;

export default function Page() {
  return (
    <Doc path="/pages/install/" name="Install" lead="Interspan is source you copy. A component is one file and one stylesheet, and both live in your project.">
      <Section name="Needs">
        <List variant="bullet" items={["React 19 or newer", "A bundler that loads CSS files: Next.js, Vite, Remix", "No Tailwind, no CSS-in-JS, no runtime"]} />
      </Section>
      <Section name="1. Add the base">
        <Text size="body">The tokens, the two typefaces and the reset. Every component needs them, and adding a component adds them too.</Text>
        <CodeBlock code={add("base")} />
      </Section>
      <Section name="Fonts">
        <Text size="body">
          Unzip <Link href="/fonts/RespanMono.zip" variant="inline">Respan Mono</Link> into <Code copy>public/fonts/respan-mono</Code>. For Roboto Mono instead, add <Code copy={add("roboto-mono")}>roboto-mono</Code> and set <Code copy>{'data-mono="roboto"'}</Code> on <Code>html</Code>.
        </Text>
      </Section>
      <Section name="2. Add a component">
        <CodeBlock code={add("button")} />
        <Text size="body">
          The files land in <Code copy>{target}</Code>. Without the CLI, copy them from the Source section of any component page.
        </Text>
      </Section>
      <Section name="Pin a version">
        <CodeBlock code={`npx shadcn@latest add ${site}/r/${current}/button.json`} />
        <Text size="body">
          A versioned address never changes. Without one you get the latest.
        </Text>
      </Section>
      <Section name="3. Load the styles">
        <Text size="body">
          Once, in the root layout. Put <Code copy>interspan</Code> on the element your pages sit in. Every item you add brings its own stylesheet in <Code copy>{`${target}/styles`}</Code>: import each one here, as button.css is below. The CLI lists them after each add.
        </Text>
        <CodeBlock code={LAYOUT} />
      </Section>
      <Section name="4. Use it">
        <CodeBlock code={USE} />
      </Section>
      <Section name="Make it yours">
        <Text size="body">
          Change <Code copy>tokens.ts</Code> and <Code copy>tokens.css</Code> first: every size, space and color is there, and every component follows. Change a component file when the system itself should change, never to fit one page.
        </Text>
      </Section>
      <Section name="Everything">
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
          The full list for tools is at <Code copy>{`${site}/r/registry.json`}</Code>.
        </Text>
      </Section>
    </Doc>
  );
}
