import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A linked thread, artifact or file inside a conversation. A quiet inline row replaces a surrounding card.";
export const metadata = docMetadata("ChatReference", LEAD, "/pages/chat-reference/");

export default function Page() {
  return <Doc path="/pages/chat-reference/" name="ChatReference" lead={LEAD}>
    <Section name="Linked work"><Example name="chatreference/basic" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="href">href</Code>, "The referenced page, through the app’s LinkProvider."],
      [<Code key="title">title</Code>, "The link’s name."],
      [<Code key="kind">kind</Code>, "Optional type, such as Thread or Artifact."],
      [<Code key="detail">detail</Code>, "Optional context, such as a version or file size."],
    ]} /></Section>
    <Source name="chat-reference" />
  </Doc>;
}
