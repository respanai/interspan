"use client";
import { useState } from "react";
import { Button, PromptBox } from "interspan/pages";

export default function PromptBoxHero() {
  const [text, setText] = useState("");
  return (
    <PromptBox
      label="Message"
      placeholder="What are we building?"
      value={text}
      onChange={setText}
      onSubmit={() => setText("")}
      variant="hero"
      trailing={
        <Button size="small" variant="primary" disabled={!text.trim()} onClick={() => setText("")}>
          Send
        </Button>
      }
    />
  );
}
