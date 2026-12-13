import { Accordion, Heading, Stack, Text } from "interspan/pages";

export default function Faq() {
  return (
    <Stack gap={16}>
      <Heading size="heading" title="Questions" />
      <Accordion
        items={[
          { name: "Can I use it in a commercial product?", content: <Text size="body">Yes. Interspan is MIT licensed.</Text> },
          { name: "Does it work without Tailwind?", content: <Text size="body">Yes. It ships one stylesheet and needs nothing else.</Text> },
          { name: "Is there a dark mode?", content: <Text size="body">Every part has one, set by the page or by the reader.</Text> },
        ]}
      />
    </Stack>
  );
}
