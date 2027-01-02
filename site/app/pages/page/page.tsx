import type { ReactNode } from "react";
import { Link, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";
import { Props, Shape } from "@/components/props";

const LEAD = "The header, contents and footer every page sits in.";

export const metadata = docMetadata("Page", LEAD, "/pages/page/");

export default function Page() {
  return (
    <Doc path="/pages/page/" name="Page" lead={LEAD}>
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
      <Section name="Phone header">
        <Table
          columns={[{ name: "phoneHeader", nowrap: true }, { name: "On a phone" }, { name: "For" }]}
          rows={[
            ["bar", "The logo, the main action and the menu over the page", "Sites, docs"],
            ["title", "The menu before the page’s title, held there while the work scrolls. The open menu keeps the main action and the search at its foot while the places scroll. A swipe toward the end opens the menu from anywhere on the page, and one back closes it. On a page whose Heading has a way back no arrow shows: the same swipe goes there, and in a panel it closes the panel. A control of your own does this inside data-way-back.", "Apps where every page has a Heading"],
          ]}
        />
      </Section>
      <Section name="Footer">
        <Table
          columns={[{ name: "position", nowrap: true }, { name: "Where it stands" }, { name: "For" }]}
          rows={[
            ["fixed", "Held at the window’s foot, one line, the page scrolling under it. At the end on a phone", "Docs, changelogs, product screens"],
            ["end", "After the page, never above the window’s foot", "Marketing, articles"],
          ]}
        />
        <Text size="body" tone="secondary">
          A footer link that is already in the header is left out.
        </Text>
        <Example name="page/footer" />
      </Section>
      <Section name="Rail">
        <Text size="body" tone="secondary">
          The <Link href="/blocks/reference/" variant="inline">API reference</Link> block holds its request and response in a wide rail, and its endpoints in folders.
        </Text>
      </Section>
      <Section name="Props">
        <Props
          of="Page"
          rows={[
            ["layout", "document, app, screen, door. See Layouts", "document"],
            ["brand", "The logo, where it leads and its label"],
            ["brand.logoSize", "regular (15 px high), large (20 px high)", "regular"],
            ["brand.mark", "{ width, name }: how wide the mark at the logo’s start is and how far in its name starts, in logo heights. In a sidebar whose rows have icons, the mark centers over them and the name starts where their words do."],
            ["home", "Where the name leads"],
            ["name", "The site’s name beside the logo"],
            ["links", "The site’s main places. An icon shows before the name in a sidebar or a menu, and `unread`, a count of what is new, after it."],
            ["maker", "Who makes the site: logo, href and label, after a hairline"],
            ["social", "Icon links at the end of the header, such as GitHub"],
            ["search", "A Command"],
            ["actions", "Buttons at the end of the header"],
            ["nav", "The contents in groups, and the page you are on. See The nav"],
            ["header", "top, side, both. See Where the header stands", "top"],
            ["rail", "A column held in view beside the text from 1100 px. narrow: the page’s own contents. wide: half the page, for a request and its response."],
            ["panel", "A SidePanel that stays from page to page, such as an assistant. From 1100 px the page makes room for it."],
            ["mode", "light or dark, always", "The reader’s setting"],
            ["modeSwitch", "A sun or moon switch at the end of a site’s header. An app keeps the mode in Settings, with ModeSetting."],
            ["footer", "position (fixed, end) and what the Footer holds. fixed takes note, links and maker only."],
            ["fluid", "Sizes grow with the window, for marketing"],
            ["width", "With layout app. window fills the window. column stops at 1008 px, in the middle.", "window"],
            ["apps", "With header side or both. The apps one sign-in reaches: items and current. The app’s name opens a menu of them."],
            ["scope", "With header side or both. The workspace and project shown, as one control. See The scope"],
            ["card", "With header side or both. The workspace in brief above the account: an href, up to two figures and the other app"],
            ["secondary", "With header side or both. Rows above the account: name, icon, and href for a page (Docs, Support) or onSelect for a step done here (Retry connection)"],
            ["update", "With header side. A new version waits: name (Reload to update), short (Update) and onSelect. One blue button with a rocket, over the account and, under 1100 px, in the header."],
            ["account", "With header side or both. Who is signed in: name, their picture (avatar), items as Menu takes them, and href for their own page, which the picture and name then open"],
            ["attention", "What in the contents waits for this person, in words: “2 need attention”. On a phone the menu button wears a mark and reads it out."],
            ["sidebar", "With header side. open and onOpenChange: from 1100 px a handle at the sidebar’s edge closes it and opens it again. Without it the sidebar is always open."],
            ["sidebarSearch", "With header both. The search stands in the sidebar in place of the header."],
          ]}
        />
      </Section>
      <Section name="Layouts">
        <Shape
          name="Layout"
          plain
          rows={[
            ["document", "A page to read, docs or marketing, on the full rhythm"],
            ["app", "Screens people work in. The work starts 40 px under the header, and its parts stand 40 px apart on their own."],
            ["screen", "An app that is one screen and never scrolls"],
            ["door", "One task alone, such as sign in: its Narrow in the middle of the window"],
          ]}
        />
      </Section>
      <Section name="Where the header stands">
        <Shape
          name="Header"
          plain
          rows={[
            ["top", "A header across the page"],
            ["side", "A sidebar from 1100 px wide: the logo, search, places, groups and the account at its foot. A header and a menu under that."],
            ["both", "The header across the window, with the brand, scope, links and actions, and the sidebar under it"],
          ]}
        />
      </Section>
      <Section name="The nav">
        <Shape
          name="Part"
          rows={[
            ["current", "The href of the page you are on. A page left out marks the one whose address it sits under."],
            ["groups[].name, items", "A name over its pages. An item with items is a folder; the one holding this page starts open.", "Required"],
            ["groups[].onAction, actionLabel", "A button beside the group’s name, such as New"],
            ["groups[].actions", "A menu for the group itself, such as Rename and Delete. Opened with the ellipsis, right click or Shift F10."],
            ["groups[].open, onOpenChange", "The group’s name opens and closes it, and the page keeps which. Closed, it still shows the page you are on and pages with an unread, attention, warning or error badge. Not with href."],
            ["items[].name, href", "The page", "Required"],
            ["items[].items, open", "Pages under a page, shown while you are on it or one of them. open keeps them in view from everywhere, such as a channel’s threads; a closed group leaves the unread ones."],
            ["items[].method", "An endpoint’s method, after its name in its own color"],
            ["items[].badge", "label and tone: a status beside the name. unread sets the name in bold ink. While unread rows are out of sight, a button at that edge of the sidebar or menu says how many and goes to the nearest. links[].unread is not counted there."],
            ["items[].strong", "The name in bold ink without a badge, for a page whose icon already says that it waits for you"],
            ["items[].actions", "A menu, opened with the ellipsis, right click or Shift F10"],
            ["items[].rename", "Edits the name in place: label names the field, onSave gets the trimmed text. Throw an Error to keep the draft and show its message."],
            ["items[].onRename", "In place of rename, your own editor, on double click and F2"],
          ]}
        />
        <Text size="body">Nav is the same list on its own, for a page that is not a Page.</Text>
        <Props of="Nav" rows={[["groups", "The groups, as above"], ["current", "The href of the page you are on"]]} />
      </Section>
      <Section name="The scope">
        <Shape
          name="Part"
          rows={[
            ["workspaces", "id, name and projects for each", "Required"],
            ["current", "The project’s id", "Required"],
            ["onChange", "Gets the id of the project to go to", "Required"],
            ["pending", "Holds it while a switch lands", "false"],
          ]}
        />
        <Text size="body">
          Workspaces open beside the projects of the one pointed at, or one level at a time on a phone. A search shows from nine projects.
        </Text>
      </Section>
      <Section name="Header props">
        <Props
          of="Header"
          rows={[
            ["brand, home, name", "As on Page", "Required"],
            ["links, search, actions, nav, apps, secondary, scope, card, account, attention", "As on Page"],
            ["modeSwitch", "A light and dark switch"],
          ]}
        />
      </Section>
      <Section name="Footer props">
        <Props
          of="Footer"
          rows={[
            ["note", "One line"],
            ["links", "Links on the note’s line, or the closing line with groups. onClick in place of href makes a button: Cookie settings."],
            ["logo", "Above the note"],
            ["groups", "Up to four groups of links, on columns 2 to 4"],
            ["legal", "The copyright line"],
            ["social", "name, href, an icon and a count: 1.2K"],
          ]}
        />
      </Section>
      <Source name="page" />
    </Doc>
  );
}
