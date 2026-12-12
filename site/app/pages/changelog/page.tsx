import { List, Stack, Text } from "interspan/pages";
import { Doc, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { releases } from "@/changelog";

const LEAD = "Semantic versions. Before 1.0, a minor can break.";

export const metadata = docMetadata("Changelog", LEAD, "/pages/changelog/", "Every Interspan release and what changed.");

/** A release date as people read it: 2026-12-12 is Dec 12, 2026. */
const readable = (date: string) =>
  date === "unreleased"
    ? "Unreleased"
    : new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default function Page() {
  return (
    <Doc path="/pages/changelog/" name="Changelog" lead={LEAD}>
      {releases.map((r) => (
        <Section key={r.version} name={r.version}>
          <Stack gap={16}>
            <Text size="label" tone="soft">
              {readable(r.date)}
            </Text>
            <List variant="bullet" items={r.notes} />
          </Stack>
        </Section>
      ))}
    </Doc>
  );
}
