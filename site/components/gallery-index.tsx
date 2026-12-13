import { Text } from "interspan/pages";
import { Section } from "./doc";
import { GalleryFrame } from "./gallery";
import { hrefOf } from "./nav";

/** Every component in its group: the thing itself, live and still, its name and what it is for. The name is the link,
   and its press area covers the tile, so the specimen inside holds no link of its own. */
export function Gallery(props: { groups: { name: string; items: { name: string; lead: string }[] }[] }) {
  return props.groups.map((group) => (
    <Section key={group.name} name={group.name}>
      <ul className="gallery">
        {group.items.map((item) => (
          <li key={item.name} className="gallery-tile">
            <GalleryFrame name={item.name} />
            <a className="gallery-name" href={hrefOf(item.name)}>
              {item.name}
            </a>
            <Text size="label" tone="secondary">
              {item.lead}
            </Text>
          </li>
        ))}
      </ul>
    </Section>
  ));
}
