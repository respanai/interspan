import { Code, Link, Table } from "interspan/pages";
import { Doc, Example, Section } from "@/components/doc";
import { docMetadata } from "@/components/meta";
import { Props } from "@/components/props";
import { Source } from "@/components/source";

const LEAD = "A conversation in one reading column, with the prompt always in reach.";
export const metadata = docMetadata("ChatWorkspace", LEAD, "/pages/chat-workspace/");

export default function Page() {
  return <Doc path="/pages/chat-workspace/" name="ChatWorkspace" lead={LEAD} wide>
    <Section name="Conversation"><Example name="chatworkspace/basic" /></Section>
    <Section name="Comments"><Example name="chatworkspace/comments" /></Section>
    <Section name="A whole screen"><Table columns={[{ name: "Part" }, { name: "Use" }]} rows={[
      [<Code key="page">{'<Page layout="screen">'}</Code>, "Fills the window on a phone as well as a desktop. History scrolls while the prompt stays visible."],
      [<Code key="messages">MessageRun</Code>, "Group consecutive messages from one speaker under one identity. Use MessageRunItem for each body or attachment."],
      [<Code key="ref">canvasRef</Code>, "Your app owns follow-output and history anchoring through the work viewport."],
      [<Link key="demo" href="/demos/chat/" variant="inline">Full-screen chat demo</Link>, "A shared conversation, compact sidebar and docked details."],
    ]} /></Section>
    <Section name="Props"><Props
        of="ChatWorkspace"
        rows={[
          ["toolbar", "Title, view controls and details action. It holds the page’s edges in every state, so nothing in it moves when a panel or a terminal opens."],
          ["label", "Accessible name for the scrolling conversation."],
          ["children", "MessageRun groups and other conversation content."],
          ["prompt", "A PromptBox held below history, aligned to its reading column. Its error takes the hint’s place, so a failed send moves nothing."],
          ["status", "Optional quiet context below the prompt."],
          ["inspector", "Optional Inspector. Opening moves focus inside; closing returns it to the opener."],
          ["comments", "Keeps a column beside the conversation for what people say about its messages (MessageRunItem’s comments). Narrower, they stand under their message."],
          ["fit", "AgentWorkspace content or screen sizing. Leave at content for chat."],
        ]}
      /></Section>
    <Source name="chat-workspace" />
  </Doc>;
}
