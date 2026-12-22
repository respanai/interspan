import { Badge, Button, CopyText, Heading } from "interspan/pages";

export default function HeadingFacts() {
  return (
    <Heading
      title="Support bot"
      badges={<Badge tone="warning">Past due</Badge>}
      facts={[
        { name: "Balance", value: "$12.40" },
        { name: "Last call", value: "4m ago" },
        { name: "Owner", value: <CopyText key="owner">maya@acme.dev</CopyText> },
      ]}
      actions={
        <Button size="small" variant="secondary">
          Edit
        </Button>
      }
    />
  );
}
