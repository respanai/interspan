import { Accordion, CodeBlock } from "interspan/react";

export default function AccordionCompact() {
  return (
    <Accordion
      variant="compact"
      items={[
        { name: "Python", content: <CodeBlock code={'client.chat.completions.create(model="gpt-5")'} /> },
        { name: "TypeScript", content: <CodeBlock code={'client.chat.completions.create({ model: "gpt-5" })'} /> },
      ]}
    />
  );
}
