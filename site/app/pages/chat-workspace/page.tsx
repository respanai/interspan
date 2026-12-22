import { Code, Link, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Source } from "@/components/source";

const LEAD = "A conversation with a shared reading column and a prompt that stays in reach. Space separates the work without extra toolbar or footer rules.";
export const metadata = docMetadata("ChatWorkspace", LEAD, "/pages/chat-workspace/");

export default function Page() {
  return <Doc path="/pages/chat-workspace/" name="ChatWorkspace" lead={LEAD}>
    <Section name="Conversation"><Example name="chatworkspace/basic" /></Section>
    <Section name="A whole screen"><Table columns={[{ name: "Part" }, { name: "Use" }]} rows={[
      [<Code key="page">{'<Page layout="screen">'}</Code>, "Fills the window on a phone as well as a desktop. History scrolls while the prompt stays visible."],
      [<Code key="messages">MessageRun</Code>, "Group consecutive messages from one speaker under one identity. Use MessageRunItem for each body or attachment."],
      [<Code key="ref">canvasRef</Code>, "Your app owns follow-output and history anchoring through the work viewport."],
      [<Link key="demo" href="/demos/chat/" variant="inline">Full-screen chat demo</Link>, "A shared conversation, compact sidebar and docked details."],
    ]} /></Section>
    <Section name="Props"><Table columns={[{ name: "Prop" }, { name: "Use" }]} rows={[
      [<Code key="toolbar">toolbar</Code>, "Title, view controls and details action. It holds the page's edges in every state, so nothing in it moves when a panel or a terminal opens."],
      [<Code key="label">label</Code>, "Accessible name for the scrolling conversation."],
      [<Code key="children">children</Code>, "MessageRun groups and other conversation content."],
      [<Code key="prompt">prompt</Code>, "A PromptBox held below history, aligned to its reading column. Its error takes the hint's place, so a failed send moves nothing."],
      [<Code key="status">status</Code>, "Optional quiet context below the prompt."],
      [<Code key="inspector">inspector</Code>, "Optional Inspector. Opening moves focus inside; closing returns it to the opener."],
      [<Code key="fit">fit</Code>, "AgentWorkspace content or screen sizing. Leave at content for chat."],
    ]} /></Section>
    <Source name="chat-workspace" />
  </Doc>;
}
