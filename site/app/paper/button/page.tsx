import { Button, Code, Row, Stack, Table, Text } from "@respan/paper";
import { control, size, type } from "@respan/paper/tokens";
import { Doc, Example, Pair, Section } from "@/components/doc";

export const metadata = { title: "Button" };

const px = (n: number) => `${n}px`;
const label = (k: "small" | "large") => {
  const t = type[control[k].type];
  return `${t.desk[0]} / ${t.desk[1]}, 500`;
};

export default function Page() {
  return (
    <Doc path="/paper/button/" name="Button" lead="Two sizes and three kinds. A button owns its size, so every button on every page is one of these.">
      <Section name="Sizes">
        <Example
          code={`<Button size="small" kind="primary" href="/demo">Book a demo</Button>
<Button size="large" kind="primary" href="/demo">Book a demo</Button>`}
        >
          <Button size="small" kind="primary" href="#sizes">
            Book a demo
          </Button>
          <Button size="large" kind="primary" href="#sizes">
            Book a demo
          </Button>
        </Example>
        <Text size="body">Small is for the bar, forms and anything beside text. Large closes a page or a post. There is no third size.</Text>
      </Section>
      <Section name="Kinds">
        <Example
          code={`<Button size="small" kind="primary">Book a demo</Button>
<Button size="small" kind="soft">Join Span-03 waitlist</Button>
<Button size="small" kind="key">Get API key</Button>`}
        >
          <Button size="small" kind="primary">
            Book a demo
          </Button>
          <Button size="small" kind="soft">
            Join Span-03 waitlist
          </Button>
          <Button size="small" kind="key">
            Get API key
          </Button>
        </Example>
        <Table
          columns={[{ name: "Kind", nowrap: true }, { name: "For" }]}
          rows={[
            ["primary", "The one filled action in view."],
            ["soft", "The quiet action beside it."],
            ["key", "Get API key only. Its brackets open under a pointer."],
          ]}
        />
      </Section>
      <Section name="States">
        <Example
          stack
          code={`<Button size="small" kind="primary" disabled>Joining</Button>
<Button size="small" kind="soft" disabled>Done</Button>
<Button size="small" kind="primary" fill>Join waitlist</Button>`}
        >
          <Row gap={24} align="center">
            <Button size="small" kind="primary" disabled>
              Joining
            </Button>
            <Button size="small" kind="soft" disabled>
              Done
            </Button>
          </Row>
          <Button size="small" kind="primary" fill>
            Join waitlist
          </Button>
        </Example>
        <Text size="body">A button never moves up or down under a pointer or a press. On a touch screen a press dims it.</Text>
      </Section>
      <Section name="Measures">
        <Table
          columns={[{ name: "" }, { name: "Small", align: "end" }, { name: "Large", align: "end" }]}
          rows={[
            ["Height", px(control.small.height), px(control.large.height)],
            ["Side padding", px(control.small.pad), px(control.large.pad)],
            ["Label", label("small"), label("large")],
            ["Touch target", px(size.tap.value), px(size.tap.value)],
            ["Corner", px(size.radius.value), px(size.radius.value)],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Stack gap={40}>
          <Pair
            good={
              <>
                <Button size="small" kind="soft">
                  Join waitlist
                </Button>
                <Button size="small" kind="primary">
                  Book a demo
                </Button>
              </>
            }
            goodNote="One filled button in view."
            bad={
              <>
                <Button size="small" kind="primary">
                  Join waitlist
                </Button>
                <Button size="small" kind="primary">
                  Book a demo
                </Button>
              </>
            }
            badNote="Two filled buttons compete."
          />
          <Pair
            good={
              <Button size="small" kind="primary">
                Join waitlist
              </Button>
            }
            goodNote="A verb and its object."
            bad={
              <Button size="small" kind="primary">
                Click here to join the waitlist now
              </Button>
            }
            badNote="A sentence is not a label."
          />
        </Stack>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "gray", fit: true }]}
          rows={[
            [<Code key="1">size</Code>, "small, large", "Required"],
            [<Code key="2">kind</Code>, "primary, soft, key", "Required"],
            [<Code key="3">href</Code>, "A link. Without it the button is a button.", ""],
            [<Code key="4">fill</Code>, "As wide as its container.", ""],
            [<Code key="5">disabled</Code>, "Cannot be pressed.", ""],
          ]}
        />
        <Text size="body">It takes no class name and no style.</Text>
      </Section>
    </Doc>
  );
}
