"use client";
import { useRef, useState } from "react";
import { Button, ChatReference, ChatWorkspace, Field, Form, Heading, Inspector, InspectorSection, List, Menu, MessageRun, MessageRunItem, PromptBox, Properties, Text, ToolChain } from "interspan/pages";

/** `as`: h1 where the screen is the page. */
export default function ChatWorkspaceBasic(props: { as?: "h1" | "h2" }) {
  const [text, setText] = useState("");
  const [details, setDetails] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const canvas = useRef<HTMLDivElement>(null);
  const send = () => {
    if (!text.trim()) return;
    setSent((all) => [...all, text]);
    setText("");
    requestAnimationFrame(() => { if (canvas.current) canvas.current.scrollTop = canvas.current.scrollHeight; });
  };
  return <ChatWorkspace
    label="Design conversation"
    canvasRef={canvas}
    toolbar={<Heading as={props.as} size="title" title="#design" actions={<Button size="small" aria-expanded={details} onClick={() => setDetails(!details)}>Details</Button>} />}
    inspector={details ? <Inspector title="Conversation" description="Shared with the team" onClose={() => setDetails(false)}>
      <InspectorSection name="People"><List variant="plain" items={["Alex Li", "Pat Kim", "Sam Chen", "Claude Code"]} /></InspectorSection>
      <InspectorSection name="Work"><Properties items={[{ name: "Folder", value: "/projects/search" }, { name: "Model", value: "Default" }]} /></InspectorSection>
      <InspectorSection name="Comment"><Form size="small" density="compact" onSubmit={(e) => e.preventDefault()} actions={<Button variant="primary" type="submit">Comment</Button>}><Field label="Your comment" name="comment" multiline placeholder="Add a note for the team" /></Form></InspectorSection>
    </Inspector> : undefined}
    prompt={<PromptBox fill label="Message" value={text} onChange={setText} onSubmit={send} placeholder="Message #design…"
      leading={<Button size="small" variant="plain" onClick={() => setText((t) => t + "@")}>@</Button>}
      trailing={<Button size="small" variant="primary" disabled={!text.trim()} onClick={send}>Send</Button>}
      hint="Enter sends, Shift+Enter adds a line" />}
    status={<span>Team conversation</span>}
  >
    <MessageRun role="user" author="Pat" identity="Pat Kim" avatarSrc="/icon.svg" avatarDecoration={{ art: "laurel", tier: "rare" }} meta="9:41">
      <MessageRunItem>Can we make search easier to use on a phone?</MessageRunItem>
      <MessageRunItem>I’ve linked the current flow below.</MessageRunItem>
      <MessageRunItem><ChatReference href="#flow" title="Search flow" kind="Artifact" detail="Version 2" /></MessageRunItem>
    </MessageRun>
    <MessageRun role="user" author="Sam" identity="Sam Chen" meta="9:42">
      <MessageRunItem>The filters take most of the first screen. I would keep the query and results together.</MessageRunItem>
    </MessageRun>
    <MessageRun role="assistant" author="Claude Code" identity="Claude Code" tag="Agent" meta="9:43">
      <MessageRunItem>I’ll keep the query above the results and move the optional filters into details.</MessageRunItem>
      <MessageRunItem><ToolChain items={[{ id: "search", title: "Read search.ts", status: "done", content: <Text tone="secondary">The query and results can share one view.</Text> }]} /></MessageRunItem>
      <MessageRunItem><ChatReference href="#review" title="Review the search flow" kind="Thread" /></MessageRunItem>
    </MessageRun>
    <MessageRun role="user" author="You" identity="Alex Li" variant="bubble" meta="9:44">
      <MessageRunItem>That works.</MessageRunItem>
      <MessageRunItem>Keep the current keyboard shortcuts.</MessageRunItem>
    </MessageRun>
    <MessageRun role="assistant" author="Claude Code" identity="Claude Code" tag="Agent" hideAvatar authorHref="#agent" meta="9:45">
      <MessageRunItem>I’ll check narrow windows, long queries and keyboard navigation before handing it back.</MessageRunItem>
      <MessageRunItem><Text tone="secondary">Messages share a reading column. The composer holds its place while the conversation scrolls. On desktop, details open beside the conversation.</Text></MessageRunItem>
    </MessageRun>
    {sent.map((message, index) => <MessageRun key={index} role="user" author="You" identity="Alex Li" variant="bubble" hideSender><MessageRunItem plain actions={<Menu label="Message actions" items={[{ name: "Reuse", onSelect: () => setText(message) }]} icon={<svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3" cy="8" r="1" /><circle cx="8" cy="8" r="1" /><circle cx="13" cy="8" r="1" /></svg>} />}>{message}</MessageRunItem></MessageRun>)}
  </ChatWorkspace>;
}
