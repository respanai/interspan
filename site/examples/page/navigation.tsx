"use client";
import { useState } from "react";
import { Button, Field, Form, Nav, Stack } from "interspan/pages";

export default function Navigation() {
  const [threads, setThreads] = useState(["Research notes", "Release plan"]);
  const [open, setOpen] = useState(true);
  const [draft, setDraft] = useState<string>();
  return <Stack gap={16}>
    <Nav current="#thread-0" groups={[{
      name: "Threads",
      open,
      onOpenChange: setOpen,
      onAction: () => setDraft(""),
      actionLabel: "New thread",
      items: threads.map((name, id) => ({
        name, href: "#thread-" + id,
        rename: {
          label: "Thread name",
          onSave: (value: string) => {
            if (!value) throw new Error("Enter a thread name.");
            setThreads(current => current.map((title, i) => i === id ? value : title));
          },
        },
      })),
    }]} />
    {draft !== undefined && <Form size="small" onSubmit={event => {
      event.preventDefault();
      if (!draft.trim()) return;
      setThreads(current => [...current, draft.trim()]);
      setDraft(undefined);
    }} actions={<>
      <Button onClick={() => setDraft(undefined)}>Cancel</Button>
      <Button type="submit" variant="primary" disabled={!draft.trim()}>Create thread</Button>
    </>}>
      <Field name="thread" label="New thread name" value={draft} onChange={setDraft} />
    </Form>}
  </Stack>;
}
