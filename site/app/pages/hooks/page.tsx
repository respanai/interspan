import { Code, CodeBlock, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";

const LEAD = "Functions for a component of your own.";

export const metadata = docMetadata(
  "Hooks",
  LEAD,
  "/pages/hooks/",
  "Interspan’s hooks for React and SolidJS: copy text, read and set the light or dark mode, pick the code typeface, write numbers as the charts do.",
);

const FORMAT = `import { exact } from "interspan/charts";
import { formatVideoTime } from "interspan/pages";

exact(48213, "count"); // 48,213
exact(1204.5, "money"); // $1,204.50
exact(0.124, "percent"); // 12.4%
exact(64000, "duration"); // 1m 4s
formatVideoTime(75.5); // 1:15.5`;

const names: [react: string, solid: string, does: string][] = [
  ["useCopy", "createCopy", "Copies text and says so for a moment"],
  ["useMode", "createMode", "The mode the page is in: light or dark"],
  ["useModeChoice", "createModeChoice", "What the reader picked: system, light or dark"],
  ["chooseMode", "chooseMode", "Sets the mode and remembers it"],
  ["useMono", "createMono", "The code typeface: respan or roboto"],
  ["chooseMono", "chooseMono", "Sets the code typeface and remembers it"],
  ["formatVideoTime", "formatVideoTime", "Seconds as 1:15.5"],
  ["exact", "exact", "A number as charts write it, from the charts entry"],
];

export default function Page() {
  return (
    <Doc path="/pages/hooks/" name="Hooks" lead={LEAD}>
      <Section name="All of them">
        <Table
          columns={[{ name: "React", nowrap: true }, { name: "SolidJS", nowrap: true }, { name: "What it does", under: true }]}
          rows={names.map(([react, solid, does]) => [
            <Code key="r" copy>
              {react}
            </Code>,
            <Code key="s" copy>
              {solid}
            </Code>,
            does,
          ])}
        />
      </Section>
      <Section name="Copy">
        <Text size="body">Returns whether the text was just copied, and the function that copies it. A Button with copy does this on its own.</Text>
        <Example name="hooks/copy" />
      </Section>
      <Section name="Mode">
        <Text size="body">useMode and useModeChoice are undefined until the page runs in a browser. The mode is set by modeScript in the head.</Text>
        <Example name="hooks/mode" />
      </Section>
      <Section name="Numbers and time">
        <CodeBlock code={FORMAT} />
      </Section>
    </Doc>
  );
}
