import { Prose, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Prose" };

export default function Page() {
  return (
    <Doc
      path="/pages/prose/"
      name="Prose"
      lead="Text that arrives as plain HTML. One wrapper gives it the system’s look."
    >
      <Section name="Prose">
        <Example name="prose/basic" />
      </Section>
      <Source name="prose" />
    </Doc>
  );
}
