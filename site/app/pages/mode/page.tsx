import { Code, CodeBlock, Table, Text, type ColorName } from "interspan/pages";
import { color, colorDark } from "interspan/pages/tokens";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Light and dark. A mode changes the colors and nothing else.";

export const metadata = docMetadata("Mode", LEAD, "/pages/mode/");

const ROOT = `<body>
  <Mode name="dark">{children}</Mode>
</body>`;

const names = Object.keys(color) as ColorName[];

export default function Page() {
  return (
    <Doc path="/pages/mode/" name="Mode" lead={LEAD}>
      <Section name="Dark">
        <Example name="mode/dark" />
      </Section>
      <Section name="Page root">
        <Text size="body">Mode adds no padding, so it can be the page root.</Text>
        <CodeBlock code={ROOT} />
      </Section>
      <Section name="Tokens">
        <Table
          columns={[
            { name: "Token", nowrap: true },
            { name: "Light", tone: "soft", nowrap: true },
            { name: "Dark", tone: "soft", nowrap: true },
          ]}
          rows={names.map((n) => [
            <Code key={n} copy={`var(--interspan-color-${n})`}>
              {n}
            </Code>,
            <Code key="l" copy>
              {color[n].value}
            </Code>,
            <Code key="d" copy>
              {colorDark[n].value}
            </Code>,
          ])}
        />
      </Section>
      <Source name="mode" />
    </Doc>
  );
}
