"use client";
import { useEffect, useRef, useState } from "react";
import { AgentWorkspace, Button, Heading, Inspector, InspectorSection, Message, PromptBox, Properties, Stack, Text } from "interspan/pages";

/** `as`: h1 where the screen is the page. */
export default function AgentWorkspaceBasic(props: { as?: "h1" | "h2" }) {
  const [text, setText] = useState("");
  const [details, setDetails] = useState(false);
  const [sent, setSent] = useState<string[]>([]);
  const canvas = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const toLatest = () => { if (canvas.current) canvas.current.scrollTop = canvas.current.scrollHeight; };
  // Away once the reader has gone back up from where they were, until they reach the end.
  useEffect(() => {
    const work = canvas.current;
    if (!work) return;
    let last = work.scrollTop;
    const follow = () => {
      if (work.scrollHeight - work.scrollTop - work.clientHeight < 24) setAway(false);
      else if (work.scrollTop < last) setAway(true);
      last = work.scrollTop;
    };
    work.addEventListener("scroll", follow, { passive: true });
    return () => work.removeEventListener("scroll", follow);
  }, []);
  const send = () => {
    if (!text.trim()) return;
    setSent((messages) => [...messages, text]);
    setText("");
    requestAnimationFrame(toLatest);
  };
  return (
    <AgentWorkspace
      label="Agent conversation"
      canvasRef={canvas}
      onLatest={away ? toLatest : undefined}
      toolbar={<Heading as={props.as} size="title" title="Review the search flow" description="Alex → Agent"
        actions={<Button size="small" aria-expanded={details} onClick={() => setDetails(!details)}>Details</Button>} />}
      inspector={details ? <Inspector title="Session" onClose={() => setDetails(false)}>
        <InspectorSection name="Access"><Properties items={[{ name: "Owner", value: "Alex" }, { name: "Visibility", value: "Private" }]} /></InspectorSection>
      </Inspector> : undefined}
      prompt={<PromptBox fill label="Message" value={text} onChange={setText} onSubmit={send} placeholder="Ask the agent…"
        trailing={<Button size="small" variant="primary" disabled={!text.trim()} onClick={send}>Send</Button>}
        hint="Enter sends · Shift+Enter adds a line" />}
      status={<><span>Workstation · /projects/search</span><span>Default model</span></>}
    >
      <Message role="user" author="Alex">Review search on a phone. Check the empty state and the result list.</Message>
      <Message role="assistant" author="Agent" tag="Agent">I’ll inspect the current flow and compare the empty, loading and populated states.</Message>
      <Stack gap={24}>
        {["Empty state", "Loading state", "Results", "Filters", "Keyboard navigation", "Narrow windows"].map((name) => (
          <Stack key={name} gap={12}><Text size="heading">{name}</Text><Text tone="secondary">The work scrolls here while the prompt stays in place. Details open beside this conversation without changing its width.</Text></Stack>
        ))}
      </Stack>
      {sent.map((message, index) => <Message key={index} role="user" author="Alex">{message}</Message>)}
    </AgentWorkspace>
  );
}
