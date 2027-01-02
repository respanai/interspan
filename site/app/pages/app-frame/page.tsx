import { Code, Link, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A screen to work in: toolbar, scrolling canvas, status line, details beside it.";

export const metadata = docMetadata("AppFrame", LEAD, "/pages/app-frame/");

export default function Page() {
  return (
    <Doc path="/pages/app-frame/" name="AppFrame" lead={LEAD} wide>
      <Section name="A board">
        <Example name="appframe/board" />
      </Section>
      <Section name="As a whole screen">
        <Table
          columns={[{ name: "Part", nowrap: true }, { name: "Use" }]}
          rows={[
            [<Code key="a" copy>{`<Page layout="screen">`}</Code>, "On a desktop the page is the window’s height and never scrolls: the frame takes what the header leaves, and only its canvas scrolls. Under 1100 px it scrolls as a page and the canvas scrolls sideways"],
            [<Link key="b" variant="inline" href="/blocks/runs/">Runs board</Link>, "The whole screen, with a header, to copy"],
          ]}
        />
      </Section>
      <Section name="Props">
        <Props
        of="AppFrame"
        rows={[
          ["toolbar", "What the screen is, then its figures and switches, on one baseline over a hairline. Stacked under 1100 px"],
          ["label", "Names the canvas for a screen reader"],
          ["axis", "A scale or header row that holds still at the canvas’s top and moves sideways with the work. Its hairline shows once the work scrolls under it"],
          ["status", "One quiet line under the canvas, over a hairline"],
          ["inspector", "An Inspector over the canvas’s right while something is chosen. The canvas keeps its width, so nothing under it moves"],
          ["canvasRef", "The canvas, to scroll it from code"],
          ["fit", "The work draws itself for any width, as a list does. Without it the canvas keeps a working width under 1100 px and scrolls sideways. window: under 1100 px too it is as tall as the window, with its status line at the foot"],
          ["children", "The work. It is as wide as the canvas, or its own least width when wider. Sticky at left 0 pins a name column"],
        ]}
      />
      </Section>
      <Source name="app-frame" />
    </Doc>
  );
}
