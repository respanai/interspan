import { Code, Link, List, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A chat, or other help, that stays beside every page of an app.";

export const metadata = docMetadata("SidePanel", LEAD, "/pages/side-panel/");

export default function Page() {
  return (
    <Doc path="/pages/side-panel/" name="SidePanel" lead={LEAD}>
      <Section name="Example">
        <Example name="sidepanel/basic" />
        <Text size="body">
          In an app, give it to the Page as <Code>panel</Code>, and the page makes room for it. See <Link variant="inline" href="/blocks/assistant/">an app with an assistant</Link>.
        </Text>
      </Section>
      <Section name="Rules">
        <List
          variant="bullet"
          items={[
            "From 1100 px it stands beside the page, and both are in use. Under that it lies over the page’s end, and on a phone over all of it.",
            "Closed, what it holds stays alive, so an answer goes on being written.",
            "Opened, focus goes to the field at its foot, and closed, back to what opened it. On a touch screen the keyboard waits for a tap.",
            "Opened from a dialog or a sheet, it stands on top until that closes.",
            <>For the details of one selected thing, use an <Link variant="inline" href="/pages/inspector/">Inspector</Link>.</>,
          ]}
        />
      </Section>
      <Section name="Props">
        <Props
          of="SidePanel"
          rows={[
            ["open", "Whether it shows", "Required"],
            ["onClose", "The cross and Escape. The app sets open to false", "Required"],
            ["title", "What it holds, or the conversation’s name", "Required"],
            ["children", "What scrolls: Messages", "Required"],
            ["actions", "Before the cross: icon Buttons and Menus"],
            ["foot", "Held under what scrolls: a PromptBox"],
            ["follow", "Keeps the newest words in view while the reader is at the end. Once they scroll up, a button jumps back", "false"],
            ["width", "How wide the reader made it, 360 to 720 px, as onResize gave it. The app remembers it"],
            ["onResize", "Its edge can then be dragged, or moved with the arrow keys. Enter gives it its own width back, and this gets none"],
          ]}
        />
      </Section>
      <Source name="side-panel" />
    </Doc>
  );
}
