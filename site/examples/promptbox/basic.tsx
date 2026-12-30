"use client";
import { useState } from "react";
import { Button, PromptBox } from "interspan/pages";

export default function PromptBoxBasic() {
  const [text, setText] = useState("");
  return (
    <PromptBox
      label="Message"
      placeholder="Ask for a change"
      value={text}
      onChange={setText}
      onSubmit={() => setText("")}
      hint="Enter sends, Shift Enter adds a line"
      trailing={
        <Button size="small" variant="primary" disabled={!text.trim()} onClick={() => setText("")}>
          Send
        </Button>
      }
    />
  );
}
