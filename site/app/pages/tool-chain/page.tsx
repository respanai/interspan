import { Text } from "interspan/pages";
import { Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props, Shape } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "What an agent did, step by step. Each step opens to its detail.";

export const metadata = docMetadata("ToolChain", LEAD, "/pages/tool-chain/");

export default function Page() {
  return (
    <Doc path="/pages/tool-chain/" name="ToolChain" lead={LEAD}>
      <Section name="Steps">
        <Example name="toolchain/basic" />
      </Section>
      <Section name="Folded">
        <Example name="toolchain/summary" />
      </Section>
      <Section name="Props">
        <Props
          of="ToolChain"
          rows={[
            ["items", "The steps, in order"],
            ["summary", "Folds them under one line: Read 4 files"],
          ]}
        />
        <Part name="A step">
          <Shape
            name="Part"
            rows={[
              ["id, title", "What it is", "Required"],
              ["status", "running, done, error, pending, neutral"],
              ["detail", "A few words after the title: a path, a time"],
              ["content", "What it opens to"],
            ]}
          />
        </Part>
      </Section>
      <Source name="tool-chain" />
    </Doc>
  );
}
