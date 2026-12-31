import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props } from "@/components/props";

const LEAD = "Pictures that open something, each over its title.";

export const metadata = docMetadata("Tiles", LEAD, "/pages/tiles/");

export default function Page() {
  return (
    <Doc path="/pages/tiles/" name="Tiles" lead={LEAD} wide>
      <Section name="Tiles">
        <Example name="tiles/basic" />
      </Section>
      <Section name="Meta first">
        <Example name="tiles/posts" />
      </Section>
      <Section name="Badge">
        <Example name="tiles/badge" />
      </Section>
      <Section name="Image provider">
        <Example name="tiles/provider" />
      </Section>
      <Section name="Props">
        <Props
        of="Tiles"
        rows={[
          ["items", "href, src, title, meta, by: { name, src } for whose it is, badge: { tone, label }"],
          ["columns", "2, 3, 4"],
          ["ratio", "16:9, 3:2, 1:1"],
          ["order", "title-meta, meta-title", "title-meta"],
          ["priority", "How many tiles, from the first, load at once.", "0"],
        ]}
      />
      </Section>
      <Section name="ImageProvider">
        <Props
        of="ImageProvider"
        rows={[
          ["component", "Takes src, alt, sizes and priority, and fills its box: next/image with fill, for one.", "img"],
        ]}
      />
      </Section>
      <Source name="tiles" />
    </Doc>
  );
}
