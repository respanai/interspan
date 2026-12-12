import { Code, Figure, Table, Text } from "@respan/paper";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Figure" };

export default function Page() {
  return (
    <Doc path="/paper/figure/" name="Figure" lead="A picture at a set shape, its caption under. Three shapes, so pictures line up across a page.">
      <Section name="Figure">
        <Example stack code={`<Figure src="/span-03.jpg" alt="Span-03 answering a question about a live stream" ratio="16:9" caption="Span-03 on a live stream." />`}>
          <Figure src="/span-03.jpg" alt="Span-03 answering a question about a live stream" ratio="16:9" caption="Span-03 on a live stream." />
        </Example>
        <Text size="body">The picture fills its shape and is cut to fit. It loads when it nears the window.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>src</Code>, "The picture.", "Required"],
            [<Code key="2" copy>alt</Code>, "What it shows, for people who cannot see it.", "Required"],
            [<Code key="3" copy>ratio</Code>, "16:9, 3:2, 1:1", "Required"],
            [<Code key="4" copy>caption</Code>, "One line under the picture.", ""],
          ]}
        />
      </Section>
      <Source name="figure" />
    </Doc>
  );
}
