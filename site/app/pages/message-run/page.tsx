import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Consecutive messages from one speaker, with one identity and space between turns. No surrounding cards or separator lines.";
export const metadata = docMetadata("MessageRun", LEAD, "/pages/message-run/");

export default function Page() {
  return <Doc path="/pages/message-run/" name="MessageRun" lead={LEAD}>
    <Section name="Grouped messages"><Example name="messagerun/basic" /></Section>
    <Section name="Reactions"><Text>Give EmojiPicker the groups your app supports. Pass quick reactions and the current person's selections. Choosing the same reaction twice leaves it selected.</Text><Example name="messagerun/reactions" /></Section>
    <Section name="Identity"><Text>Keep the displayed author separate from the avatar identity. A turn labelled “You” still uses the person’s name or email for its initials. Put agent and model information in the quiet tag.</Text></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="role">role</Code>, "user, assistant or system."],
      [<Code key="author">author</Code>, "Displayed speaker label."],
      [<Code key="authorIcon">authorIcon</Code>, "Show an agent logo in place of the name. The name stays available on hover and to screen readers."],
      [<Code key="quote">MessageQuote</Code>, "Pass author, excerpt and onOpen to link a reply to its original. Supply a cancel button for a draft."],
      [<Code key="reaction">MessageReaction</Code>, "Give the emoji, its name, users, pressed and onChange. A check marks your reaction. Use icon for a custom image."],
      [<Code key="floating">floatingActions</Code>, "On a MessageRunItem, show a raised toolbar beside its footer on hover or focus. On touch the marks stay in view, unboxed, on the footer's line: give two there, such as a reaction and a Menu with the rest."],
      [<Code key="identity">identity</Code>, "Actual person or agent name for the avatar. Defaults to author."],
      [<Code key="variant">variant</Code>, "Use plain for incoming conversation and bubble for the signed-in person’s messages at the end of the line."],
      [<Code key="hideAvatar">hideAvatar</Code>, "Remove the avatar column. The author and optional link stay visible."],
      [<Code key="hideSender">hideSender</Code>, "Hide the avatar, author and tag. Assistive technology can still read the author."],
      [<Code key="meta">meta</Code>, "A timestamp or other short context."],
      [<Code key="tag">tag</Code>, "Agent or model label. No colored pill."],
      [<Code key="actions">actions</Code>, "Controls appear on hover and keyboard focus. On touch screens they stay visible. An icon menu gains a fill on interaction."],
      [<Code key="item">MessageRunItem</Code>, "One body inside the group. Use thread for a persistent reply action or count. Use actions for extra controls."],
    ]} /></Section>
    <Source name="message-run" />
  </Doc>;
}
