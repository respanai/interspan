import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A link to a thread, an artifact or a file, inside a conversation.";
export const metadata = docMetadata("ChatReference", LEAD, "/pages/chat-reference/");

export default function Page() {
  return <Doc path="/pages/chat-reference/" name="ChatReference" lead={LEAD}>
    <Section name="Linked work"><Example name="chatreference/basic" /></Section>
    <Section name="Props"><Props
        of="ChatReference"
        rows={[
          ["href", "The referenced page, through the app’s LinkProvider."],
          ["title", "The link’s name."],
          ["kind", "Optional type, such as Thread or Artifact."],
          ["detail", "Optional context, such as a version or file size."],
        ]}
      /></Section>
    <Source name="chat-reference" />
  </Doc>;
}
