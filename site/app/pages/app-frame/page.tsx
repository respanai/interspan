import { Code, Link, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "One screen to work in: a toolbar, a canvas that scrolls both ways, a status line, and the chosen thing beside it.";

export const metadata = docMetadata("AppFrame", LEAD, "/pages/app-frame/");

export default function Page() {
  return (
    <Doc path="/pages/app-frame/" name="AppFrame" lead={LEAD}>
      <Section name="A board">
        <Example name="appframe/board" />
      </Section>
      <Section name="As a whole screen">
        <Table
          columns={[{ name: "Part", nowrap: true }, { name: "Use" }]}
          rows={[
            [<Code key="a" copy>{`<Page layout="screen">`}</Code>, "On a desktop the page is the window's height and never scrolls: the frame takes what the header leaves, and only its canvas scrolls. Under 1100 it scrolls as a page and the canvas scrolls sideways"],
            [<Link key="b" variant="inline" href="/blocks/runs/">Runs board</Link>, "The whole screen, with a header, to copy"],
          ]}
        />
      </Section>
      <Section name="Props">
        <Table
          columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
          rows={[
            [<Code key="a" copy>toolbar</Code>, "What the screen is, then its figures and switches, on one baseline over a hairline. Stacked under 1100", "Required"],
            [<Code key="b" copy>label</Code>, "Names the canvas for a screen reader", "Required"],
            [<Code key="c" copy>axis</Code>, "A scale or header row that holds still at the canvas's top and moves sideways with the work. Its hairline shows once the work scrolls under it", "None"],
            [<Code key="d" copy>status</Code>, "One quiet line under the canvas, over a hairline", "None"],
            [<Code key="e" copy>inspector</Code>, "An Inspector over the canvas's right while something is chosen. The canvas keeps its width, so nothing under it moves", "None"],
            [<Code key="f" copy>canvasRef</Code>, "The canvas, to scroll it from code", "None"],
            [<Code key="h" copy>fit</Code>, "The work draws itself for any width, as a list does. Without it the canvas keeps a working width under 1100 and scrolls sideways", "false"],
            [<Code key="g" copy>children</Code>, "The work. It is as wide as the canvas, or its own least width when wider. Sticky at left 0 pins a name column", "Required"],
          ]}
        />
      </Section>
      <Source name="app-frame" />
    </Doc>
  );
}
