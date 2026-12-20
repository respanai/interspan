"use client";
import { useState } from "react";
import { Button, Field, Form, Nav, Stack } from "interspan/pages";

export default function Navigation() {
  const [threads, setThreads] = useState(["Research notes", "Release plan"]);
  const [index, edit] = useState<number>();
  const [value, change] = useState("");
  const start = (id: number) => {
    edit(id);
    change(threads[id] ?? "");
  };
  return <Stack gap={16}>
    <Nav current="#thread-0" groups={[{
      name: "Threads",
      onAction: () => start(threads.length),
      actionLabel: "New thread",
      items: threads.map((name, id) => ({
        name, href: "#thread-" + id,
        actions: [{ name: "Rename", onSelect: () => start(id) }],
        onRename: () => start(id),
      })),
    }]} />
    {index !== undefined && <Form size="small" onSubmit={event => {
      event.preventDefault();
      if (!value.trim()) return;
      const next = [...threads];
      next[index] = value.trim();
      setThreads(next);
      edit(undefined);
    }} actions={<>
      <Button onClick={() => edit(undefined)}>Cancel</Button>
      <Button type="submit" variant="primary" disabled={!value.trim()}>Save name</Button>
    </>}>
      <Field name="thread" label="Thread name" value={value} onChange={change} />
    </Form>}
  </Stack>;
}
