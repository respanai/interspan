"use client";
import { useState } from "react";
import { Button, MessageQuote, MessageRun, MessageRunItem, PromptBox, Stack } from "interspan/pages";

const close = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>;

export default function MessageRunQuote() {
  const [text, setText] = useState("");
  const [replying, setReplying] = useState(true);
  return (
    <Stack gap={24}>
      <MessageRun role="user" author="Pat Reyes" meta="9:44" quote={<MessageQuote author="Maya Patel" excerpt="The new cover is ready to look at. Notes on the calendar go in here." onOpen={() => {}} />}>
        <MessageRunItem>The picker opens on the right day now.</MessageRunItem>
      </MessageRun>
      <MessageRun role="user" variant="bubble" author="You" identity="Sam Ortiz" quote={<MessageQuote author="Pat Reyes" excerpt="The picker opens on the right day now." onOpen={() => {}} />}>
        <MessageRunItem>Ship it.</MessageRunItem>
      </MessageRun>
      <PromptBox
        fill
        label="Reply to Pat"
        placeholder="Reply…"
        value={text}
        onChange={setText}
        quote={replying && <MessageQuote author="Pat Reyes" excerpt="The picker opens on the right day now." onOpen={() => {}} cancel={<Button size="small" variant="plain" label="Cancel reply" icon={close} onClick={() => setReplying(false)} />} />}
      />
    </Stack>
  );
}
