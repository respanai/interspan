import { Code, Table, Text, type TextSize } from "@respan/paper";
import { type } from "@respan/paper/tokens";
import { Doc, Section } from "@/components/doc";

export const metadata = { title: "Type" };

const SIZES: TextSize[] = ["head", "title", "sub", "lead", "body", "label", "mono"];
const SAMPLE: Record<string, string> = {
  head: "Real-time perception",
  title: "Real-time perception",
  sub: "Real-time perception",
  lead: "Real-time perception with memory",
  body: "Real-time perception with memory",
  label: "Real-time perception with memory",
  mono: "Early access",
};
const track = (n: number) => (n === 0 ? "0" : `${n}em`);

export default function Page() {
  return (
    <Doc path="/paper/type/" name="Type" lead="Inter for reading, Roboto Mono for labels and code. Seven sizes, two weights.">
      <Section name="Sizes">
        <Table
          columns={[{ name: "Size" }, { name: "Name", nowrap: true }, { name: "Size / line", align: "end" }, { name: "Weight", align: "end" }, { name: "Spacing", align: "end" }]}
          rows={SIZES.map((s) => [
            <Text key={s} as="span" size={s}>
              {SAMPLE[s]}
            </Text>,
            s,
            `${type[s].desk[0]} / ${type[s].desk[1]}`,
            String(type[s].weight),
            track(type[s].tracking),
          ])}
        />
        <Text size="body">
          Code is set in <Code>code</Code>: Roboto Mono {type.code.desk[0]} / {type.code.desk[1]}.
        </Text>
      </Section>
      <Section name="On a phone">
        <Text size="body">Under 640 wide the three largest sizes step down. Body and below stay as they are.</Text>
        <Table
          columns={[{ name: "Name" }, { name: "Desktop", align: "end" }, { name: "Phone", align: "end" }]}
          rows={["head", "title", "sub", "lead"].map((s) => [s, `${type[s].desk[0]} / ${type[s].desk[1]}`, `${type[s].phone[0]} / ${type[s].phone[1]}`])}
        />
      </Section>
      <Section name="Use">
        <Table
          columns={[{ name: "Name", nowrap: true }, { name: "For" }]}
          rows={[...SIZES, "code"].map((s) => [s, type[s].use])}
        />
        <Text size="body">
          Weight 500 belongs to head, title, section headings and anything pressed. Everything else is 400. Text boxes
          are trimmed to the capital height and the baseline, so space is measured from the letters.
        </Text>
      </Section>
    </Doc>
  );
}
