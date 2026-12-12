import { List, Stack, Text } from "interspan/pages";
import { Doc, Section } from "@/components/doc";
import { releases } from "@/changelog";

export const metadata = { title: "Changelog" };

export default function Page() {
  return (
    <Doc
      path="/pages/changelog/"
      name="Changelog"
      lead="Semantic versions. Until 1.0, a minor version can break: read its notes before you update."
    >
      {releases.map((r) => (
        <Section key={r.version} name={r.version}>
          <Stack gap={16}>
            <Text size="label" tone="soft">
              {r.date}
            </Text>
            <List variant="bullet" items={r.notes} />
          </Stack>
        </Section>
      ))}
    </Doc>
  );
}
