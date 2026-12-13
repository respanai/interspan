"use client";
import { useState } from "react";
import { Stack, Writing } from "interspan/pages";

export default function WritingPost() {
  const [title, setTitle] = useState("");
  const [lead, setLead] = useState("");
  const [body, setBody] = useState("## Why it matters\n\nWrite in Markdown.");
  return (
    <Stack gap={16}>
      <Writing size="title" label="Title" placeholder="Post title" value={title} onChange={setTitle} />
      <Writing size="lead" label="Subtitle" placeholder="Add a subtitle" value={lead} onChange={setLead} />
      <Writing size="source" label="Body" value={body} onChange={setBody} />
    </Stack>
  );
}
