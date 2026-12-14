import { Cell, Clauses, Contents, Grid } from "interspan/react";

const clauses = [
  { id: "rail-terms", title: "Agreement", paragraphs: ["These terms are a contract between you and Tidewater Lab. By using the service you agree to them."] },
  { id: "rail-account", title: "Your account", paragraphs: ["You keep your sign-in details to yourself and tell us at once if someone else uses your account."] },
  { id: "rail-billing", title: "Billing", paragraphs: ["Credits are bought in advance and used up as you send requests. They do not expire while your account is open."] },
  { id: "rail-ending", title: "Ending", paragraphs: ["You can close your account at any time. We may close an account that breaks these terms."] },
];

export default function ContentsRail() {
  return (
    <Grid>
      <Cell span={1}>
        <Contents rail items={clauses.map((c) => ({ name: c.title, href: `#${c.id}` }))} />
      </Cell>
      <Cell span={2}>
        <Clauses items={clauses} />
      </Cell>
    </Grid>
  );
}
