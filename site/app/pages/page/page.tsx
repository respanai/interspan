import type { ReactNode } from "react";
import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Page" };

const PROPS = [{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft" as const, narrow: true }];
const prop = (name: string, values: string, fallback: string): ReactNode[] => [
  <Code key={name} copy>
    {name}
  </Code>,
  values,
  fallback,
];

export default function Page() {
  return (
    <Doc path="/pages/page/" name="Page" lead="The header, contents and footer every page sits in.">
      <Section name="Header">
        <Example name="page/header" />
      </Section>
      <Section name="Logo size">
        <Example name="page/logo" />
      </Section>
      <Section name="Actions">
        <Example name="page/actions" />
      </Section>
      <Section name="Menu">
        <Table
          columns={[{ name: "", nowrap: true }, { name: "Phone" }, { name: "Tablet" }]}
          rows={[
            ["Links", "Menu", "Header"],
            ["Search", "Menu", "Header"],
            ["Mode switch", "Menu", "Header"],
            ["Actions", "Menu, as full-width rows, but one primary", "Header"],
            ["Contents", "Menu", "Menu"],
          ]}
        />
      </Section>
      <Section name="Footer">
        <Table
          columns={[{ name: "position", nowrap: true }, { name: "Where it stands" }, { name: "For" }]}
          rows={[
            ["fixed", "Held at the window's foot, one line, the page scrolling under it. At the end on a phone", "Docs, changelogs, product screens"],
            ["end", "After the page, never above the window's foot", "Marketing, articles"],
          ]}
        />
        <Text size="body" tone="soft">
          A place is offered once: the Page leaves out any footer link the header already has.
        </Text>
        <Example name="page/footer" />
      </Section>
      <Section name="Props">
        <Table
          columns={PROPS}
          rows={[
            prop("brand", "The logo, where it leads and its label.", "Required"),
            prop("brand.logoSize", "regular (15 high), large (20 high).", "regular"),
            prop("home", "Where the name leads.", "Required"),
            prop("name", "The site's name beside the logo.", "None"),
            prop("links", "The site's main places.", "None"),
            prop("maker", "Who makes the site: logo, href and label, after a hairline.", "None"),
            prop("social", "Icon links, such as GitHub, at the end of the header.", "None"),
            prop("search", "A Command.", "None"),
            prop("actions", "Buttons at the end of the header.", "None"),
            prop("nav", "Contents in groups, and the page you are on.", "None"),
            prop("mode", "light or dark, with no switch.", "None"),
            prop("footer", "position (fixed or end) and what the Footer holds. fixed takes note, links and maker only.", "None"),
            prop("fluid", "Sizes grow with the window, for marketing.", "false"),
          ]}
        />
        <Table
          columns={[{ name: "Header", nowrap: true }, PROPS[1], PROPS[2]]}
          rows={[
            prop("brand, home, name", "As on Page.", "Required"),
            prop("links, search, actions, nav", "As on Page.", "None"),
            prop("modeSwitch", "A light and dark switch.", "false"),
          ]}
        />
        <Table
          columns={[{ name: "Footer", nowrap: true }, PROPS[1], PROPS[2]]}
          rows={[
            prop("note", "One line.", "Required"),
            prop("links", "Links on the note's line, or the closing line with groups. onClick in place of href makes a button: Cookie settings.", "None"),
            prop("logo", "Above the note.", "None"),
            prop("groups", "Up to four groups of links, on columns 2 to 4.", "None"),
            prop("legal", "The copyright line.", "None"),
            prop("social", "Name, href, an optional icon and an optional count: 1.2K.", "None"),
          ]}
        />
      </Section>
      <Source name="page" />
    </Doc>
  );
}
