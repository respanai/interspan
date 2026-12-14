import { Clauses } from "interspan/react";

export default function ClausesBasic() {
  return (
    <Clauses
      items={[
        {
          title: "Agreement to our legal terms",
          paragraphs: ["These terms are a contract between you and Tidewater Lab. By using the service you agree to them."],
        },
        {
          number: "1.",
          title: "Definitions",
          paragraphs: ["“Service” means the product described on this site.", "“You” means the person or company that agrees to these terms."],
        },
        {
          number: "5.",
          title: "Billing",
          paragraphs: ["You pay for the service as set out below."],
        },
        {
          number: "5.1",
          title: "Prepaid gateway credits",
          paragraphs: ["Credits are bought in advance and used up as you send requests.", "Credits do not expire while your account is open."],
        },
      ]}
    />
  );
}
