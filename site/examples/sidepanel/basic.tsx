"use client";
import { useEffect, useRef, useState } from "react";
import { Button, Message, PromptBox, SidePanel } from "interspan/pages";

const PLUS = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 3v10M3 8h10" />
  </svg>
);
const ANSWER = "Spend rose 12% last week. Most of it is support-reply, which now answers the Harbor inbox as well: 9,800 requests a day, up from 4,100. The price of each request stayed the same, so the change is all volume.";

export default function SidePanelBasic() {
  const [open, setOpen] = useState(false);
  const [width, setWidth] = useState<number>();
  const [text, setText] = useState("");
  const [said, setSaid] = useState<string[]>([]);
  const writing = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const start = () => (clearInterval(writing.current), setSaid([]));
  const send = () => {
    if (!text.trim()) return;
    clearInterval(writing.current);
    setSaid((now) => [...now, text, ""]);
    setText("");
    const words = ANSWER.split(" ");
    let count = 0;
    // The answer goes on being written while the panel is closed.
    writing.current = setInterval(() => {
      count += 1;
      setSaid((now) => [...now.slice(0, -1), words.slice(0, count).join(" ")]);
      if (count === words.length) clearInterval(writing.current);
    }, 60);
  };
  useEffect(() => () => clearInterval(writing.current), []);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Ask the assistant
      </Button>
      <SidePanel
        open={open}
        onClose={() => setOpen(false)}
        title="Assistant"
        follow
        width={width}
        onResize={setWidth}
        actions={<Button variant="plain" label="New conversation" icon={PLUS} onClick={start} />}
        foot={
          <PromptBox
            label="Message"
            placeholder="Why did spend rise?"
            value={text}
            onChange={setText}
            onSubmit={send}
            trailing={
              <Button variant="primary" disabled={!text.trim()} onClick={send}>
                Send
              </Button>
            }
          />
        }
      >
        {said.map((words, i) => (
          <Message key={i} role={i % 2 ? "assistant" : "user"} author={i % 2 ? "Assistant" : "Maya Patel"}>
            {words}
          </Message>
        ))}
      </SidePanel>
    </>
  );
}
