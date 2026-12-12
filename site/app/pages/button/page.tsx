import { Button, Code, Stack, Table } from "interspan/pages";
import { control, font, radius, size } from "interspan/pages/tokens";
import { Doc, Example, Pair, Section } from "@/components/doc";
import { Source } from "@/components/source";

export const metadata = { title: "Button" };

const px = (n: number) => `${n}px`;
const label = (k: "small" | "large") => {
  const t = font[control[k].font];
  return `${t.desktop[0]}px`;
};

export default function Page() {
  return (
    <Doc
      path="/pages/button/"
      name="Button"
      lead="Two sizes and four variants. A button owns its size, so every button on every page is one of these."
    >
      <Section name="Sizes">
        <Example name="button/sizes" />
      </Section>
      <Section name="Variants">
        <Example name="button/variants" />
        <Table
          columns={[{ name: "Variant", nowrap: true }, { name: "For" }]}
          rows={[
            ["primary", "The one filled action in view."],
            ["secondary", "The quiet action beside it."],
            ["plain", "Words with no fill, in a row of actions such as a header."],
            ["bracket", "The one action a page is built around. Its brackets open under a pointer."],
          ]}
        />
      </Section>
      <Section name="States">
        <Example name="button/states" />
        <Example name="button/full-width" />
      </Section>
      <Section name="Measures">
        <Table
          columns={[{ name: "" }, { name: "Small", align: "end" }, { name: "Large", align: "end" }]}
          rows={[
            [
              "Height",
              <Code key="a" copy>
                {px(control.small.height)}
              </Code>,
              <Code key="b" copy>
                {px(control.large.height)}
              </Code>,
            ],
            [
              "Side padding",
              <Code key="a" copy>
                {px(control.small.padding)}
              </Code>,
              <Code key="b" copy>
                {px(control.large.padding)}
              </Code>,
            ],
            [
              "Label size",
              <Code key="a" copy>
                {label("small")}
              </Code>,
              <Code key="b" copy>
                {label("large")}
              </Code>,
            ],
            [
              "Label weight",
              <Code key="a" copy>
                500
              </Code>,
              <Code key="b" copy>
                500
              </Code>,
            ],
            [
              "Touch target",
              <Code key="a" copy>
                {px(size.target.value)}
              </Code>,
              <Code key="b" copy>
                {px(size.target.value)}
              </Code>,
            ],
            [
              "Corner",
              <Code key="a" copy>
                {px(radius.value)}
              </Code>,
              <Code key="b" copy>
                {px(radius.value)}
              </Code>,
            ],
          ]}
        />
      </Section>
      <Section name="Rules">
        <Stack gap={40}>
          <Pair
            good={
              <>
                <Button size="small" variant="secondary">
                  Save
                </Button>
                <Button size="small" variant="primary">
                  Publish
                </Button>
              </>
            }
            goodNote="One filled button in view."
            bad={
              <>
                <Button size="small" variant="primary">
                  Save
                </Button>
                <Button size="small" variant="primary">
                  Publish
                </Button>
              </>
            }
            badNote="Two filled buttons compete."
          />
          <Pair
            good={
              <Button size="small" variant="primary">
                Save
              </Button>
            }
            goodNote="A verb and its object."
            bad={
              <Button size="small" variant="primary">
                Click here to save your changes now
              </Button>
            }
            badNote="A sentence is not a label."
          />
        </Stack>
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values" }, { name: "Default", tone: "soft", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                size
              </Code>,
              "small, large",
              "Required",
            ],
            [
              <Code key="2" copy>
                variant
              </Code>,
              "primary, secondary, plain, bracket",
              "Required",
            ],
            [
              <Code key="3" copy>
                href
              </Code>,
              "A link. Without it the button is a button.",
              "None",
            ],
            [
              <Code key="4" copy>
                fullWidth
              </Code>,
              "As wide as its container.",
              "false",
            ],
            [
              <Code key="5" copy>
                disabled
              </Code>,
              "Cannot be pressed.",
              "false",
            ],
          ]}
        />
      </Section>
      <Source name="button" />
    </Doc>
  );
}
