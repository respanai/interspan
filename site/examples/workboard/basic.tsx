"use client";
import { useState } from "react";
import { Segmented, Stack, WorkBoard, type WorkGroup } from "interspan/pages";

const initial: WorkGroup[] = [
  { id: "todo", label: "To do", state: "unstarted", items: [
    { id: "122", identifier: "ENG-122", title: "Preserve drafts across tabs", project: "Inbox", priority: 2,
      tags: [{ label: "Bug", color: "#de6759" }], assignee: { name: "Pat Kim" }, meta: "Dec 12" },
    { id: "123", identifier: "ENG-123", title: "Show linked issues in search results", project: "Search", priority: 3,
      tags: [{ label: "Feature", tone: "blue" }], assignee: null, meta: "Dec 13" },
  ] },
  { id: "doing", label: "In progress", state: "started", color: "#da962c", items: [
    { id: "116", identifier: "ENG-116", title: "Fix attachment previews", project: "Inbox", priority: 1,
      tags: [{ label: "Bug", color: "#de6759" }, { label: "Mobile", tone: "purple" }],
      assignee: { name: "Jules Park" }, meta: "Dec 11" },
  ] },
  { id: "review", label: "In review", state: "started", progress: 0.75, color: "#26895d", items: [] },
  { id: "done", label: "Done", state: "completed", color: "#6580e6", items: [
    { id: "108", identifier: "ENG-108", title: "Restore keyboard focus after sending", priority: 4,
      tags: [{ label: "Accessibility", tone: "green" }], assignee: { name: "Jo Huang" }, meta: "Dec 9" },
  ] },
];

export default function WorkBoardBasic() {
  const [view, setView] = useState("list");
  const [selected, select] = useState<string>();
  const [groups, setGroups] = useState(initial);
  function move(id: string, to: string) {
    const item = groups.flatMap(g => g.items).find(item => item.id === id);
    if (!item) return;
    setGroups(groups.map(group => ({
      ...group,
      items: group.id === to ? [...group.items, item] : group.items.filter(item => item.id !== id),
    })));
  }
  return <Stack gap={12}>
    <Segmented label="View" value={view} onChange={setView}
      options={[{value: "list", label: "List"}, {value: "board", label: "Board"}]} />
    <WorkBoard label="Engineering" view={view === "board" ? "board" : "list"}
      groups={groups} selected={selected} onOpen={select} onMove={move} />
  </Stack>;
}
