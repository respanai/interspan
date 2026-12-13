import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Link, Table } from "interspan/pages";
import { Doc, Section } from "@/components/doc";
import { pageMetadata } from "@/components/meta";
import { COMPONENTS, hrefOf } from "@/components/nav";

const LEAD = "Each one is a file and a stylesheet you copy into your project.";

export const metadata = pageMetadata({
  title: "Components · Interspan",
  description: "React components for pages and docs. Each one installs with npx interspan add, with props and source on its page.",
  path: "/pages/components/",
});

/** A component's lead, read from its own page when the site is built, so it is written once. */
function leadOf(name: string) {
  const source = readFileSync(join(process.cwd(), "app", hrefOf(name).slice(1), "page.tsx"), "utf8");
  return (source.match(/const LEAD = "([^"]*)"/) ?? source.match(/<Doc [^>]*lead="([^"]*)"/))?.[1] ?? "";
}

export default function Page() {
  return (
    <Doc path="/pages/components/" name="Components" lead={LEAD}>
      <Section name="All components">
        <Table
          label="All components"
          columns={[{ name: "Component", nowrap: true }, { name: "What it is", tone: "soft" }]}
          rows={COMPONENTS.map((name) => [
            <Link key="name" href={hrefOf(name)} variant="inline">
              {name}
            </Link>,
            leadOf(name),
          ])}
        />
      </Section>
    </Doc>
  );
}
