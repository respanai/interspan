import { Code, Table, Text } from "@respan/paper";
import { DialogDemo } from "@/components/dialog-demo";
import { Doc, Example, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Dialog" };

export default function Page() {
  return (
    <Doc path="/paper/dialog/" name="Dialog" lead="A card of paper over the page for one short task. Never full screen, no shadow.">
      <Section name="Dialog">
        <Example
          code={`const [open, setOpen] = useState(false);

<Button size="small" variant="primary" onClick={() => setOpen(true)}>Join waitlist</Button>
<Dialog open={open} onClose={() => setOpen(false)} title="Join the Span-03 waitlist">
  <Field label="Email" name="email" type="email" />
  <Button size="large" variant="primary" fullWidth>Join waitlist</Button>
</Dialog>`}
        >
          <DialogDemo />
        </Example>
        <Text size="body">It closes on Escape, on the cross and on a press outside the card. Focus stays inside while it is open and returns to the button after.</Text>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>open</Code>, "The page owns this.", "Required"],
            [<Code key="2" copy>onClose</Code>, "Called when it asks to close.", "Required"],
            [<Code key="3" copy>title</Code>, "What the task is.", "Required"],
          ]}
        />
      </Section>
      <Source name="dialog" />
    </Doc>
  );
}
