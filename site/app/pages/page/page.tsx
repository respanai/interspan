import type { ReactNode } from "react";
import { Code, Link, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Page" };

const PROPS = [{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary" as const, narrow: true }];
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
      <Section name="Navigation actions">
        <Text size="body" tone="secondary">
          Double-click a thread name, press F2 on a focused thread or choose Rename… from its menu. The name is selected in place.
          Press Enter or click away to save. Press Escape to cancel.
        </Text>
        <Example name="page/navigation" />
      </Section>
      <Section name="Menu">
        <Table
          columns={[{ name: "Part", hideName: true, nowrap: true }, { name: "Phone" }, { name: "Tablet" }]}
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
        <Text size="body" tone="secondary">
          A place is offered once: the Page leaves out any footer link the header already has.
        </Text>
        <Example name="page/footer" />
      </Section>
      <Section name="Rail">
        <Text size="body" tone="secondary">
          The <Link href="/blocks/reference/" variant="inline">API reference</Link> block holds its request and response in a wide rail, and its endpoints in folders.
        </Text>
      </Section>
      <Section name="Props">
        <Table
          columns={PROPS}
          rows={[
            prop("brand", "The logo, where it leads and its label.", "Required"),
            prop("brand.logoSize", "regular (15 high), large (20 high).", "regular"),
            prop("home", "Where the name leads.", "Required"),
            prop("name", "The site's name beside the logo.", "None"),
            prop("links", "The site's main places. An optional icon precedes the name in a sidebar or menu.", "None"),
            prop("maker", "Who makes the site: logo, href and label, after a hairline.", "None"),
            prop("social", "Icon links, such as GitHub, at the end of the header.", "None"),
            prop("search", "A Command.", "None"),
            prop("actions", "Buttons at the end of the header.", "None"),
            prop("nav", "Contents in groups, and the page you are on. An item with items is a folder that opens and closes; the folder holding this page starts open. A page left out marks the page whose address it sits under. An endpoint's page takes a method, shown after its name in the method's color. An optional badge with label and tone gives a row a readable status beside its name.", "None"),
            prop("nav.groups", "Give a group onAction and actionLabel to add a button beside its name. The menu closes on mobile when the button is pressed.", "None"),
            prop("nav.items", "Give a page actions for a menu opened with the ellipsis, right click or Shift+F10. For a custom editor, onRename handles double-click and F2 when rename is absent.", "None"),
            prop("nav.items.rename", "Adds Rename… to the menu and enables inline editing. Set label to name the field. Update the item’s name in onSave(value), which receives the trimmed text and can return a promise. Throw an Error to show its message and keep the draft. Optional onStart can hold a list in place and return a cleanup function.", "None"),
            prop("rail", "A column held in view beside the text from 1100 wide. narrow: the page's own contents. wide: half the page, for a request and response, and after the text under 1100. narrow is left out under 1100.", "None"),
            prop("mode", "light or dark, always.", "The reader's setting"),
            prop("modeSwitch", "A sun or moon switch at the end of a site's header. Not with mode, header side, or an app, screen or door layout: an app keeps the mode in Settings with ModeSetting.", "false"),
            prop("footer", "position (fixed or end) and what the Footer holds. fixed takes note, links and maker only.", "None"),
            prop("fluid", "Sizes grow with the window, for marketing.", "false"),
            prop("width", "With layout app. window: the work fills the window, as canvases and wide tables want. column: the work stops at 1008 and stands in the middle, so forms, tables and charts share one width on a wide screen.", "window"),
            prop("header", "top: a header across the page. side: an app's sidebar from 1100 wide (the logo and the app switch, search and actions, the places as rows, the groups, and the secondary rows and the account at its foot); the header and its menu under 1100. both: the header across the window, with the brand, the scope, links, social and actions, and the sidebar under it. From 1100 wide the two share one ground: the logo starts where the sidebar's rows do, and the actions end where the page does.", "top"),
            prop("apps", "With header side. The apps one sign-in reaches: items (name, href) and current, the href of this one. Beside the logo, this app's name opens a menu of them: this one ticked, the others ending in ↗ and opening in place. At the top of the menu under 1100.", "None"),
            prop("scope", "With header side or both. The workspace and the project shown, as one control: workspaces (id, name and their projects), current (the project's id) and onChange, which gets the project to go to. It opens the workspaces beside the projects of the one pointed at, or one level at a time on a phone, with a search from nine projects up. Beside the logo with both, over the search with side, and in the header under 1100. One workspace opens its projects alone; one project is its name. pending holds it while a switch lands.", "None"),
            prop("card", "With header side or both. The workspace in brief above the account: an href, up to two figures (name, value, and a warning or error tone) and the other app (name, href). In the menu under 1100.", "None"),
            prop("secondary", "With header side or both. Rows above the account for places like Docs and Support. Provide a name, href and optional icon. The one nav.current names is marked as the page you are on. External links open in a new tab.", "None"),
            prop("attention", "What in the contents waits for this person, in words: \"2 need attention\". While the contents are in the menu, its button wears an orange mark and reads the words out.", "None"),
            prop("account", "With header side or both. Who is signed in: name (often the email) and items, as Menu takes them. form: the id of a form to submit, for Sign out. A row at the sidebar's foot opening a menu above it; at the menu's foot under 1100.", "None"),
            prop("layout", "document: a read, docs or marketing, on the full rhythm. app: screens people work in. The work starts 40 under the header, sections stand 64 apart, the page title is set at title size, and the page's parts stand 40 apart on their own, so no page picks a gap. screen: an app that is one screen, which never scrolls. door: one task alone (sign in, sign up, verify), its Narrow in the middle of the window, always fluid so it keeps the site's scale.", "document"),
          ]}
        />
        <Table
          columns={[{ name: "Header", nowrap: true }, PROPS[1], PROPS[2]]}
          rows={[
            prop("brand, home, name", "As on Page.", "Required"),
            prop("links, search, actions, nav, apps, secondary, scope, card, account, attention", "As on Page.", "None"),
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
