"use client";
import { useState } from "react";
import { Button, PromptBar, PromptBox } from "interspan/pages";

export default function PromptBarBasic() {
  const [text, setText] = useState("");
  return (
    <PromptBar hint="Enter to send, Shift Enter for a new line">
      <PromptBox
        label="Message"
        placeholder="Ask for a change"
        value={text}
        onChange={setText}
        fill
        trailing={<Button size="small" variant="primary" disabled={!text.trim()}>Send</Button>}
      />
    </PromptBar>
  );
}
