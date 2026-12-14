import { Contents } from "interspan/react";

export default function ContentsColumns() {
  return (
    <Contents
      columns={2}
      items={[
        "Definitions",
        "Your account",
        "Payment",
        "Your content",
        "Acceptable use",
        "Privacy",
        "Changes",
        "Ending the agreement",
        "Liability",
        "Governing law",
      ].map((name, i) => ({ name, href: `#clause-${i + 1}` }))}
    />
  );
}
