import { Rows, Section } from "interspan/pages";

export default function LayoutSection() {
  return (
    <Section name="Section name">
      <Rows
        items={[
          { href: "#", lead: "Jan 12, 2027", title: "The title of the first thing" },
          { href: "#", lead: "Jan 4, 2027", title: "The title of the second thing" },
        ]}
      />
    </Section>
  );
}
