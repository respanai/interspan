"use client";
import { Button, EmptyState } from "interspan/pages";

export default function EmptyStateBasic() {
  return (
    <EmptyState
      title="No tasks yet"
      description="Describe a change and an agent opens a pull request."
      action={<Button size="small" variant="primary">New task</Button>}
      suggestions={[
        { label: "Fix a bug", description: "Paste the error", onSelect: () => {} },
        { label: "Write tests", description: "Pick a file", onSelect: () => {} },
      ]}
    />
  );
}
