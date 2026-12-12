import { Link, Table, Text } from "@respan/paper";
import { Doc, Section } from "@/components/doc";

export const metadata = { title: "Respan Design" };

export default function Page() {
  return (
    <Doc path="/" name="Respan Design" lead="Two systems. One for pages, one for apps.">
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
    </Doc>
  );
}
