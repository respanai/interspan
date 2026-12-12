import { Clauses } from "interspan/pages";

export default function ClausesBasic() {
  return (
    <Clauses
      items={[
        {
          title: "Definitions",
          paragraphs: [
            "“Service” means the product described on this site.",
            "“You” means the person or company that agrees to these terms.",
          ],
        },
        {
          title: "Your account",
          paragraphs: [
            "You keep your sign-in details to yourself.",
            "You tell us at once if someone else uses your account.",
            "We may close an account that breaks these terms.",
          ],
        },
      ]}
    />
  );
}
