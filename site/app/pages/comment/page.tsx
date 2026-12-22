import { Code, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A comment on a document or a change, with what it quotes, its replies and its actions.";
export const metadata = docMetadata("Comment", LEAD, "/pages/comment/");

export default function Page() {
  return <Doc path="/pages/comment/" name="Comment" lead={LEAD}>
    <Section name="Review comment"><Example name="comment/basic" /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="author">author</Code>, "Who wrote it."],
      [<Code key="meta">meta</Code>, "When, or where."],
      [<Code key="badge">badge</Code>, "Its state: a tone and a label."],
      [<Code key="quote">quote</Code>, "The words it is about."],
      [<Code key="replies">replies</Code>, "Each an id, an author, a body and optional meta."],
      [<Code key="actions">actions</Code>, "Buttons under the comment."],
    ]} /></Section>
    <Source name="comment" />
  </Doc>;
}
