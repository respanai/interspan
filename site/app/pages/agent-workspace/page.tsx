import { Code, Link, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "An agent screen with scrolling work, a prompt that stays put and session details beside it. Fits a phone as well as a desktop.";
export const metadata = docMetadata("AgentWorkspace", LEAD, "/pages/agent-workspace/");

export default function Page() {
  return (
    <Doc path="/pages/agent-workspace/" name="AgentWorkspace" lead={LEAD}>
      <Section name="Conversation"><Example name="agentworkspace/basic" /></Section>
      <Section name="As a whole screen">
        <Table columns={[{ name: "Part", nowrap: true }, { name: "Use" }]} rows={[
          [<Code key="page">{`<Page layout="screen">`}</Code>, "The containing page fills the window at every width. Only the work and inspector scroll. Put AgentWorkspace directly in the page or inside a height-constrained flex column."],
          [<Code key="prompt">prompt</Code>, "A PromptBox below the work. It is outside the work viewport, so the text field and its actions stay on screen."],
          [<Code key="ref">canvasRef</Code>, "The work viewport. Your app decides when to follow streamed output, release the reader or preserve position while loading history."],
          [<Link key="demo" variant="inline" href="/demos/agent-workspace/">Full-screen demo</Link>, "The same composition in a Page, at the window’s height."],
        ]} />
      </Section>
      <Section name="Props">
        <Table columns={[{ name: "Prop", nowrap: true }, { name: "Values", under: true }, { name: "Default", tone: "secondary", narrow: true }]} rows={[
          [<Code key="toolbar">toolbar</Code>, "Title, view switch and actions above the work", "Required"],
          [<Code key="label">label</Code>, "Accessible name of the scrolling work region", "Required"],
          [<Code key="children">children</Code>, "Transcript or other work. Wide code and media scroll inside the work viewport", "Required"],
          [<Code key="prompt">prompt</Code>, "A composer held below the work", "None"],
          [<Code key="status">status</Code>, "One quiet line below the prompt", "None"],
          [<Code key="inspector">inspector</Code>, "An Inspector using AppFrame’s panel behavior. Focus moves inside when opened and returns to its opener when closed. On a phone it fills the screen until closed", "None"],
          [<Code key="canvasRef">canvasRef</Code>, "React ref object, or a ref callback in Solid, receiving the scrolling viewport", "None"],
          [<Code key="onLatest">onLatest</Code>, "Brings the reader back to the newest work. Give it only while they have scrolled away: a mark stands over the end of the work, and nothing moves for it", "None"],
          [<Code key="fit">fit</Code>, "content: work grows and scrolls. screen: children can fill the available work height, for a terminal or preview", "content"],
        ]} />
      </Section>
      <Source name="agent-workspace" />
    </Doc>
  );
}
