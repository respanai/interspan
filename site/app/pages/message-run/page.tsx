import { Code, Table, Text } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "Consecutive messages from one speaker, with one identity and space between turns. No surrounding cards or separator lines.";
export const metadata = docMetadata("MessageRun", LEAD, "/pages/message-run/");

export default function Page() {
  return <Doc path="/pages/message-run/" name="MessageRun" lead={LEAD}>
    <Section name="Grouped messages"><Example name="messagerun/basic" /></Section>
    <Section name="Identity"><Text>Keep the displayed author separate from the avatar identity. A turn labelled “You” still uses the person’s name or email for its initials. Put agent and model information in the quiet tag.</Text></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="role">role</Code>, "user, assistant or system."],
      [<Code key="author">author</Code>, "Displayed speaker label."],
      [<Code key="identity">identity</Code>, "Actual person or agent name for the avatar. Defaults to author."],
      [<Code key="variant">variant</Code>, "plain for an open conversation; bubble for a quiet human turn aligned at the end."],
      [<Code key="meta">meta</Code>, "A timestamp or other short context."],
      [<Code key="tag">tag</Code>, "Agent or model label. No colored pill."],
      [<Code key="actions">actions</Code>, "Controls that remain in place, appearing under hover or keyboard focus."],
      [<Code key="item">MessageRunItem</Code>, "One body inside the group. Optional meta, actions and plain text wrapping."],
    ]} /></Section>
    <Source name="message-run" />
  </Doc>;
}
