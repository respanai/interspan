"use client";
import { useState } from "react";
import { Attachments, Button, PromptBox, type Attachment } from "interspan/pages";

const send = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>;
const added: Attachment[] = [
  { id: "1", kind: "picture", name: "photo-1.jpg", src: "/sample-1.jpg" },
  { id: "2", kind: "file", name: "quarterly-report.pdf", detail: "PDF, 1.2 MB" },
  { id: "3", kind: "picture", name: "photo-3.jpg", src: "/sample-3.jpg", pending: true },
];

export default function MessageMediaAttachments() {
  const [text, setText] = useState("");
  const [files, setFiles] = useState(added);
  return (
    <PromptBox
      label="Message Pat"
      placeholder="Message Pat…"
      value={text}
      onChange={setText}
      attachments={files.length > 0 && <Attachments label="Attached files" items={files.map((file) => ({ ...file, onOpen: () => {}, onRemove: () => setFiles(files.filter(({ id }) => id !== file.id)) }))} />}
      trailing={<Button size="small" variant="primary" label="Send" icon={send} onClick={() => setText("")} />}
    />
  );
}
