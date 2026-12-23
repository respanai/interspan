import { Link, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "One turn of a conversation with an agent: who, when, and what they said.";

export const metadata = docMetadata("Message", LEAD, "/pages/message/");

export default function Page() {
  return (
    <Doc path="/pages/message/" name="Message" lead={LEAD}>
      <Section name="A conversation">
        <Example name="message/basic" />
      </Section>
      <Section name="Which one">
        <Table
          columns={[{ name: "For", nowrap: true }, { name: "Use" }]}
          rows={[
            ["An agent’s transcript, one turn at a time", "Message"],
            ["A team chat, several messages in a row from one person", <Link key="r" href="/pages/message-run/" variant="inline">MessageRun</Link>],
          ]}
        />
      </Section>
      <Section name="Props">
        <Props
          of="Message"
          rows={[
            ["role", "user, assistant, system"],
            ["author", "The name shown"],
            ["tag", "What kind of speaker: Agent, a model’s name"],
            ["meta", "When, or other short context"],
            ["actions", "Buttons, shown on hover and focus"],
            ["dimmed", "Sets it back, for a message that is not sent yet"],
            ["plain", "Words as they were typed, with their line breaks"],
            ["children", "The message"],
          ]}
        />
      </Section>
      <Source name="message" />
    </Doc>
  );
}
