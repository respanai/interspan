"use client";
import { useState } from "react";
import { Button, PromptBox } from "interspan/pages";

export default function PromptBoxError() {
  const [text, setText] = useState("Run the export again");
  return (
    <PromptBox
      label="Message"
      placeholder="Ask for a change"
      value={text}
      onChange={setText}
      onSubmit={() => setText("")}
      error="Not sent. You are offline."
      trailing={
        <Button size="small" variant="primary" disabled={!text.trim()} onClick={() => setText("")}>
          Send
        </Button>
      }
    />
  );
}
