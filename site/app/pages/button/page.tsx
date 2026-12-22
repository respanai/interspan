import { Button, Code, Stack, Table, Text } from "interspan/pages";
import { control, font, radius, size } from "interspan/pages/tokens";
import { Doc, Example, Pair, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "An action. Primary, bracket, secondary, plain or danger.";

export const metadata = docMetadata("Button", LEAD, "/pages/button/");

const px = (n: number) => `${n}px`;
const label = (k: "small" | "large") => {
  const t = font[control[k].font];
  return `${t.desktop[0]}px`;
};

export default function Page() {
  return (
    <Doc path="/pages/button/" name="Button" lead={LEAD}>
      <Section name="Sizes">
        <Example name="button/sizes" />
      </Section>
      <Section name="Variants">
        <Example name="button/variants" />
        <Table
          columns={[{ name: "Variant", nowrap: true }, { name: "Use" }]}
          rows={[
            ["primary", "The one filled action in view."],
            ["bracket", "A primary whose brackets open under a pointer, in its own padding, so it never changes size. One per page, for the action the page is for."],
            ["secondary", "The quiet action beside it."],
            ["plain", "Words with no fill, in a row of actions such as a header."],
            ["danger", "An action that deletes or cannot be undone. Filled in the error color."],
          ]}
        />
        <Text size="body">
          The brackets are the brand’s mark, from <Code copy>--interspan-mark-open</Code> and <Code copy>--interspan-mark-close</Code>. Set both to <Code>none</Code> for a bracket button with no mark.
        </Text>
      </Section>
      <Section name="Round">
        <Text size="body">
          Corners are square. A site that wants round ones sets <Code copy>{'data-shape="round"'}</Code> on <Code>html</Code>, once: buttons, fields and tracks take a 6 corner, what floats (dialogs, menus, tooltips) 8, and small marks (checkboxes, badges, thumbs) 4. Set it on any element to round only what is inside.
        </Text>
        <Example name="button/round" />
      </Section>
      <Section name="Icons">
        <Example name="button/icons" />
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Use" }]}
          rows={[
            ["leftIcon", "A mark before the words, to tell the action apart. 16 in a small button, 20 in a large one, in the label's color."],
            ["rightIcon", "A mark after the words, for where it leads: an arrow, a chevron. Same size and color."],
            ["icon and label", "A mark alone, square. The label is read out and shown in a tooltip under a pointer."],
          ]}
        />
      </Section>
      <Section name="Off the site">
        <Example name="button/out" />
        <Text size="body">
          A button whose <Code>href</Code> leaves the site ends in an arrow, drawn by the button. It opens a new tab; <Code copy>newTab=&#123;false&#125;</Code> opens it in place, for a switch to another app of yours.
        </Text>
      </Section>
      <Section name="States">
        <Example name="button/states" />
        <Example name="button/full-width" />
        <Text size="body">
          <Code copy>current</Code> for the place someone is already in, where the button that leads there stands on other pages: the same size, quiet, and nothing to press.
        </Text>
      </Section>
      <Section name="Pending">
        <Example name="button/pending" />
        <Text size="body">
          <Code copy>pending</Code> while its action runs: a ring turns in place of the words and presses do nothing. Size, place and fill stay, so nothing beside it moves. Dialog's buttons do this on their own.
        </Text>
      </Section>
      <Section name="Saved">
        <Example name="button/saved" />
        <Text size="body">
          <Code copy>saved</Code> for a moment after a Save worked: the button says Saved in its own width, so nothing beside it moves. Give it false from the start, so the width already holds both words.
        </Text>
      </Section>
      <Section name="Copy">
        <Example name="button/copy" />
        <Text size="body">
          <Code copy>copy</Code> takes the text. The button says Copied for a moment in its own width, so nothing beside it moves; a second press only restarts the moment. SplitButton takes it too.
        </Text>
      </Section>
      <Section name="Key hints">
        <Example name="button/keys" />
      </Section>
      <Section name="Data attributes">
        <Example name="button/data" />
      </Section>
      <Section name="Tokens">
        <Table
          columns={[{ name: "Measure", hideName: true }, { name: "Small", align: "end" }, { name: "Large", align: "end" }]}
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
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [
              <Code key="1" copy>
                size
              </Code>,
              "small, large",
              "small",
            ],
            [
              <Code key="2" copy>
                variant
              </Code>,
              "primary, bracket, secondary, plain",
              "secondary",
            ],
            [
              <Code key="3" copy>
                href
              </Code>,
              "Renders a link.",
              "None",
            ],
            [
              <Code key="dl" copy>
                download
              </Code>,
              "With href, saves the file instead of opening it. A string names the file. Always a plain a.",
              "None",
            ],
            [
              <Code key="nt" copy>
                newTab
              </Code>,
              "With href: true opens a page of this site in a new tab. false opens a link off the site in place, such as a switch to another app of yours.",
              "Off the site: new tab",
            ],
            [
              <Code key="pf" copy>
                prefetch
              </Code>,
              "With href, passed to the LinkProvider component, for one Next.js Link's prefetch.",
              "The component's own",
            ],
            [
              <Code key="4" copy>
                fullWidth
              </Code>,
              "Fills its container.",
              "false",
            ],
            [
              <Code key="5" copy>
                disabled
              </Code>,
              "Cannot be pressed.",
              "false",
            ],
            [
              <Code key="current" copy>
                current
              </Code>,
              "Names the place someone is in: a button's size, words with no fill, not pressed. Takes size and fullWidth.",
              "None",
            ],
            [
              <Code key="pending" copy>
                pending
              </Code>,
              "Its action runs: a ring turns in its place, at its size, and presses do nothing. Not on a link or a copy button.",
              "false",
            ],
            [
              <Code key="saved" copy>
                saved
              </Code>,
              "It worked: the button says Saved in its own width, for as long as this is true. Not on a link or a copy button.",
              "None",
            ],
            [
              <Code key="6" copy>
                data-*
              </Code>,
              "Passed on as given, for analytics.",
              "None",
            ],
            [
              <Code key="7" copy>
                aria-*
              </Code>,
              "label, describedby, controls, expanded, haspopup, current; busy while its step runs, live for words that change in place.",
              "None",
            ],
          ]}
        />
      </Section>
      <Source name="button" />
    </Doc>
  );
}
