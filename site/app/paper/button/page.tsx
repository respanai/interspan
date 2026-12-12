import { Button, Code, Row, Stack, Table, Text } from "@respan/paper";
import { control, font, radius, size } from "@respan/paper/tokens";
import { Doc, Example, Pair, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Button" };

const px = (n: number) => `${n}px`;
const label = (k: "small" | "large") => {
  const t = font[control[k].font];
  return `${t.desktop[0]} / ${t.desktop[1]}, 500`;
};

export default function Page() {
  return (
    <Doc path="/paper/button/" name="Button" lead="Two sizes and three variants. A button owns its size, so every button on every page is one of these.">
      <Section name="Sizes">
        <Example
          code={`<Button size="small" variant="primary" href="/demo">Book a demo</Button>
<Button size="large" variant="primary" href="/demo">Book a demo</Button>`}
        >
          <Button size="small" variant="primary" href="#sizes">
            Book a demo
          </Button>
          <Button size="large" variant="primary" href="#sizes">
            Book a demo
          </Button>
        </Example>
        <Text size="body">Small is for the bar, forms and anything beside text. Large closes a page or a post. There is no third size.</Text>
      </Section>
      <Section name="Variants">
        <Example
          code={`<Button size="small" variant="primary">Book a demo</Button>
<Button size="small" variant="secondary">Join Span-03 waitlist</Button>
<Button size="small" variant="bracket">Get API key</Button>`}
        >
          <Button size="small" variant="primary">
            Book a demo
          </Button>
          <Button size="small" variant="secondary">
            Join Span-03 waitlist
          </Button>
          <Button size="small" variant="bracket">
            Get API key
          </Button>
        </Example>
        <Table
          columns={[{ name: "Variant", nowrap: true }, { name: "For" }]}
          rows={[
            ["primary", "The one filled action in view."],
            ["secondary", "The quiet action beside it."],
            ["bracket", "Get API key only. Its brackets open under a pointer."],
          ]}
        />
      </Section>
      <Section name="States">
        <Example
          stack
          code={`<Button size="small" variant="primary" disabled>Joining</Button>
<Button size="small" variant="secondary" disabled>Done</Button>
<Button size="small" variant="primary" fullWidth>Join waitlist</Button>`}
        >
          <Row gap={24} align="center">
            <Button size="small" variant="primary" disabled>
              Joining
            </Button>
            <Button size="small" variant="secondary" disabled>
              Done
            </Button>
          </Row>
          <Button size="small" variant="primary" fullWidth>
            Join waitlist
          </Button>
        </Example>
        <Text size="body">A button never moves up or down under a pointer or a press. On a touch screen a press dims it.</Text>
      </Section>
      <Section name="Measures">
        <Table
          columns={[{ name: "" }, { name: "Small", align: "end" }, { name: "Large", align: "end" }]}
          rows={[
            ["Height", <Code key="a" copy>{px(control.small.height)}</Code>, <Code key="b" copy>{px(control.large.height)}</Code>],
            ["Side padding", <Code key="a" copy>{px(control.small.padding)}</Code>, <Code key="b" copy>{px(control.large.padding)}</Code>],
            ["Label", <Code key="a" copy>{label("small")}</Code>, <Code key="b" copy>{label("large")}</Code>],
            ["Touch target", <Code key="a" copy>{px(size.target.value)}</Code>, <Code key="b" copy>{px(size.target.value)}</Code>],
            ["Corner", <Code key="a" copy>{px(radius.value)}</Code>, <Code key="b" copy>{px(radius.value)}</Code>],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Stack gap={40}>
          <Pair
            good={
              <>
                <Button size="small" variant="secondary">
                  Join waitlist
                </Button>
                <Button size="small" variant="primary">
                  Book a demo
                </Button>
              </>
            }
            goodNote="One filled button in view."
            bad={
              <>
                <Button size="small" variant="primary">
                  Join waitlist
                </Button>
                <Button size="small" variant="primary">
                  Book a demo
                </Button>
              </>
            }
            badNote="Two filled buttons compete."
          />
          <Pair
            good={
              <Button size="small" variant="primary">
                Join waitlist
              </Button>
            }
            goodNote="A verb and its object."
            bad={
              <Button size="small" variant="primary">
                Click here to join the waitlist now
              </Button>
            }
            badNote="A sentence is not a label."
          />
        </Stack>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "", tone: "soft", narrow: true }]}
          rows={[
            [<Code key="1" copy>size</Code>, "small, large", "Required"],
            [<Code key="2" copy>variant</Code>, "primary, secondary, bracket", "Required"],
            [<Code key="3" copy>href</Code>, "A link. Without it the button is a button.", ""],
            [<Code key="4" copy>fullWidth</Code>, "As wide as its container.", ""],
            [<Code key="5" copy>disabled</Code>, "Cannot be pressed.", ""],
          ]}
        />
        <Text size="body">It takes no class name and no style.</Text>
      </Section>
      <Source name="button" />
    </Doc>
  );
}
