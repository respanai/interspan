"use client";
import { useState } from "react";
import { Button, Menu, PromptBox } from "interspan/pages";

const add = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>;
const send = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>;

export default function PromptBoxLine() {
  const [text, setText] = useState("");
  return (
    <PromptBox
      variant="line"
      label="Message Pat"
      placeholder="Message Pat…"
      value={text}
      onChange={setText}
      onSubmit={() => setText("")}
      leading={<Menu label="Add" icon={add} items={[{ name: "Mention", onSelect: () => {} }, { name: "Images", onSelect: () => {} }]} />}
      trailing={<Button size="small" variant="primary" label="Send" icon={send} disabled={!text.trim()} onClick={() => setText("")} />}
    />
  );
}
