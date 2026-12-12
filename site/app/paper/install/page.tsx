import { Code, CodeBlock, List, Table, Text } from "@respan/paper";
import { registry, site, target } from "@respan/paper/registry";
import { Doc, Section } from "@/components/doc";

export const metadata = { title: "Install" };

const names = Object.keys(registry).filter((n) => n !== "base");
const add = (n: string) => `npx shadcn@latest add ${site}/r/${n}.json`;

const LAYOUT = `import "@/${target}/fonts.css";
import "@/${target}/tokens.css";
import "@/${target}/styles/base.css";
import "@/${target}/styles/button.css";

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body className="paper">{children}</body>
    </html>
  );
}`;

const USE = `import { Button } from "@/${target}/button";

<Button size="small" variant="primary" href="/demo">Book a demo</Button>`;

export default function Page() {
  return (
    <Doc path="/paper/install/" name="Install" lead="Paper is source you copy. A component is one file and one stylesheet, and both live in your project.">
      <Section name="Needs">
        <List variant="bullet" items={["React 18 or newer", "A bundler that loads CSS files: Next.js, Vite, Remix", "No Tailwind, no CSS-in-JS, no runtime"]} />
      </Section>
      <Section name="1. Add the base">
        <Text size="body">The tokens, the two typefaces and the reset. Every component needs them, and adding a component adds them too.</Text>
        <CodeBlock code={add("base")} />
      </Section>
      <Section name="2. Add a component">
        <CodeBlock code={add("button")} />
        <Text size="body">
          The files land in <Code copy>{target}</Code>. Without the CLI, copy them from the Source section of any component page.
        </Text>
      </Section>
      <Section name="3. Load the styles">
        <Text size="body">
          Once, in the root layout. Put <Code copy>paper</Code> on the element your pages sit in.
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
          columns={[{ name: "Item", nowrap: true }, { name: "Needs" }, { name: "Files", align: "end" }]}
          rows={names.map((n) => {
            const item: { files: readonly string[]; needs?: readonly string[] } = registry[n as keyof typeof registry];
            return [<Code key={n} copy>{n}</Code>, ["base", ...(item.needs ?? [])].join(", "), String(item.files.length)];
          })}
        />
        <Text size="body">
          The full list for tools is at <Code copy>{`${site}/r/registry.json`}</Code>.
        </Text>
      </Section>
    </Doc>
  );
}
