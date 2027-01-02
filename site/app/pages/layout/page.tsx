import { Code, Text } from "interspan/pages";
import { Column, Doc, Example, Part, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "Four columns on a wide screen, one on a narrow one. Stack and Row set the space between things.";

export const metadata = docMetadata("Layout", LEAD, "/pages/layout/");

export default function Page() {
  return (
    <Doc path="/pages/layout/" name="Layout" lead={LEAD} wide>
      <Section name="Grid">
        <Example name="layout/grid" />
      </Section>
      <Section name="Views">
        <Example name="inspector/column" />
        <Text size="body">
          Under the desktop width a Grid’s Cells stack. Give <Code>views</Code>, one name per Cell, and one Cell shows at a
          time there instead, picked by a switch over it. Hold it with <Code>view</Code> and <Code>onViewChange</Code> to show
          the detail once a row is chosen.
        </Text>
      </Section>
      <Section name="Stack and Row">
        <Example name="layout/stack" />
      </Section>
      <Section name="Controls">
        <Example name="layout/controls" />
      </Section>
      <Section name="Beside">
        <Example name="layout/beside" />
      </Section>
      <Section name="Named section">
        <Example name="layout/section" />
      </Section>
      <Section name="Wide section">
        <Example name="layout/wide" />
        <Example name="layout/service" />
        <Text size="body">
          For a table or a chart on a data page. With no action, a Toolbar it opens with shares the name’s line. A Heading
          inside is read out one level under the name.
        </Text>
      </Section>
      <Section name="Separator">
        <Example name="layout/separator" />
      </Section>
      <Section name="Props">
        <Part name="Stack">
          <Props
            of="Stack"
            rows={[
              ["gap", "4, 8, 16, 24, 40, 64, 104, 168"],
              ["as", "The element it is: div, section, header, ul"],
              ["children", "What stands under one another"],
            ]}
          />
        </Part>
        <Part name="Row">
          <Props
            of="Row"
            rows={[
              ["align", "center, baseline, start"],
              ["children", "What stands side by side"],
            ]}
          />
        </Part>
        <Part name="Grid">
          <Props
            of="Grid"
            rows={[
              ["columns", "3, 4", "4"],
              ["views", "One name per Cell, shown one at a time under 1100 px"],
              ["view, onViewChange", "The view that shows, when the page holds it"],
              ["children", "Its Cells"],
            ]}
          />
        </Part>
        <Part name="Cell">
          <Props
            of="Cell"
            rows={[
              ["span", "1 to 4: how many columns it takes"],
              ["start", "1 to 4: the column it starts at"],
              ["children", "What it holds"],
            ]}
          />
        </Part>
        <Part name="Section">
          <Props
            of="Section"
            rows={[
              ["name", "Heads column 1. The part fills columns 2 to 4."],
              ["wide", "The name over the part, at the whole width"],
              ["icon", "Before the name, for a service: its BrandMark. With wide"],
              ["count", "How many it holds, after the name. With wide"],
              ["badge", "What it stands at, after the name. With wide"],
              ["action", "One button at the end of the name’s line. With wide"],
              ["id", "For a link to it"],
              ["children", "The part"],
            ]}
          />
        </Part>
        <Part name="Beside">
          <Props
            of="Beside"
            rows={[
              ["panel", "Controls at an inspector’s width beside the figure"],
              ["children", "The figure"],
              ["ratio", "The figure’s width over its height, so it is never taller than the window"],
              ["stacked", "figure-first, panel-first: which comes first once the panel drops under", "figure-first"],
              ["panelWidth", "inspector (384 px), or content for the width of what it holds", "inspector"],
            ]}
          />
        </Part>
        <Part name="Controls">
          <Props
            of="Controls"
            rows={[
              ["size", "small, large: the size of every field, select and button in it"],
              ["children", "The controls"],
            ]}
          />
        </Part>
        <Part name="Separator">
          <Props
            of="Separator"
            rows={[
              ["label", "A word between two hairlines, such as “or” between two ways to sign in"],
              ["tone", "unread: where what you have not seen starts, such as “14 new messages”. Blue, as the unread mark."],
            ]}
          />
        </Part>
        <Part name="Narrow">
          <Props
            of="Narrow"
            rows={[
              ["children", "One task alone in the middle of the page, such as sign in"],
            ]}
          />
        </Part>
        <Part name="VisuallyHidden">
          <Props
            of="VisuallyHidden"
            rows={[
              ["children", "Words for a screen reader only"],
            ]}
          />
        </Part>
      </Section>
      <Source name="layout" />
    </Doc>
  );
}
