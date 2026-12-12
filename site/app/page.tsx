import { Link, Table, Text } from "@respan/paper";
import { Doc, Section } from "@/components/doc";

export const metadata = { title: "Respan Design" };

export default function Page() {
  return (
    <Doc path="/" name="Respan Design" lead="Two systems, kept apart on purpose. One for pages, one for apps.">
      <Section name="Systems">
        <Table
          columns={[{ name: "System" }, { name: "For" }, { name: "Status", tone: "soft", narrow: true }]}
          rows={[
            [
              <Link key="p" href="/paper/" variant="inline">
                Paper
              </Link>,
              "Pages and documents",
              "In use",
            ],
            ["Ink", "Apps and tools", "Not published"],
          ]}
        />
      </Section>
      <Section name="Why two">
        <Text size="body">
          A page is read once, slowly. A product is used all day. They need different density, color and controls, so each
          has its own tokens and its own components. They share the typefaces and what each color means.
        </Text>
      </Section>
    </Doc>
  );
}
