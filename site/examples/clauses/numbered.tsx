import { Clauses } from "interspan/pages";

export default function ClausesNumbered() {
  return (
    <Clauses
      numbered
      items={[
        {
          number: "1.",
          title: "Your account",
          paragraphs: ["You keep your sign-in details to yourself.", "You tell us at once if someone else uses your account.", "We may close an account that breaks these terms."],
        },
      ]}
    />
  );
}
