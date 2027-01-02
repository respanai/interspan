"use client";
import { useState } from "react";
import { Badge, Button, PromptBox, Row } from "interspan/pages";

export default function PromptBoxClosed() {
  const [reply, setReply] = useState("");
  const [isResolved, setIsResolved] = useState(true);
  return (
    <PromptBox
      label="Reply"
      placeholder="Reply…"
      value={reply}
      onChange={setReply}
      trailing={<Button size="small" variant="primary" onClick={() => setIsResolved(true)}>Send</Button>}
      closed={isResolved ? <Row spread><Badge tone="success" mark="circle-check-filled">Resolved</Badge><Button size="small" onClick={() => setIsResolved(false)}>Reopen</Button></Row> : undefined}
    />
  );
}
