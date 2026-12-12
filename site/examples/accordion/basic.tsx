import { Accordion, Text } from "interspan/pages";

export default function AccordionBasic() {
  return (
    <Accordion
      items={[
        { name: "A question people ask", content: <Text size="body">Its answer, in a sentence or two.</Text> },
        { name: "Another question", content: <Text size="body">Another answer.</Text> },
        { name: "A third question", content: <Text size="body">A third answer.</Text> },
      ]}
    />
  );
}
