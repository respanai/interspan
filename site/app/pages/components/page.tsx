import { Doc, Section } from "@/components/doc";
import { pageMetadata } from "@/components/meta";
import { COMPONENTS } from "@/components/nav";
import { Index } from "@/components/showcase";

const LEAD = "Each one is a file and a stylesheet you copy into your project.";

export const metadata = pageMetadata({
  title: "Components · Interspan",
  description: "React components for pages and docs. Each one installs with the shadcn CLI, with props and source on its page.",
  path: "/pages/components/",
});

export default function Page() {
  return (
    <Doc path="/pages/components/" name="Components" lead={LEAD}>
      <Section name="All components">
        <Index names={COMPONENTS} />
      </Section>
    </Doc>
  );
}
