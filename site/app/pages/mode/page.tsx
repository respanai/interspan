import { Code, Table, Mode, type ColorName } from "interspan/pages";
import { color, colorDark } from "interspan/pages/tokens";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Mode" };

const names = Object.keys(color) as ColorName[];

export default function Page() {
  return (
    <Doc path="/pages/mode/" name="Mode" lead="Light and dark. A mode changes the colors and nothing else.">
      <Section name="Dark">
        <Example name="mode/dark" />
      </Section>
      <Section name="Values">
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
