"use client";
import { ContextMenu, LinkCard } from "interspan/pages";

const noop = () => {};

export default function ContextMenuBasic() {
  return (
    <ContextMenu
      label="Actions for Weekly digest"
      items={[
        { name: "Copy link", keys: ["Command", "L"], onSelect: noop },
        { name: "Rename", keys: ["F2"], onSelect: noop },
        { name: "Delete", group: "danger", danger: true, onSelect: noop },
      ]}
    >
      <LinkCard href="/pages/context-menu/" name="Weekly digest" description="Sent every Monday at 9:00" />
    </ContextMenu>
  );
}
