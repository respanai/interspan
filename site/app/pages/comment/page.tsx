import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A comment on a document or a change, with what it quotes, its replies and its actions.";
export const metadata = docMetadata("Comment", LEAD, "/pages/comment/");

export default function Page() {
  return <Doc path="/pages/comment/" name="Comment" lead={LEAD}>
    <Section name="Review comment"><Example name="comment/basic" /></Section>
    <Section name="Props"><Props
        of="Comment"
        rows={[
          ["author", "Who wrote it."],
          ["avatar", "Their picture, { src }, before the name. Initials stand in without one."],
          ["meta", "When, or where."],
          ["badge", "Its state: a tone and a label."],
          ["quote", "The words it is about."],
          ["replies", "Each an id, an author, a body and optional avatar and meta."],
          ["actions", "Buttons under the comment."],
        ]}
      /></Section>
    <Source name="comment" />
  </Doc>;
}
