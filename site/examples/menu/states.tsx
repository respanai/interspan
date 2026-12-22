"use client";
import { Menu } from "interspan/pages";

const noop = () => {};

export default function MenuStates() {
  return (
    <Menu
      label="Actions"
      items={[
        { name: "Open", keys: ["Enter"], onSelect: noop },
        { name: "Copy link", keys: ["Command", "L"], onSelect: noop },
        { name: "Restore", disabled: true, onSelect: noop },
        { name: "Delete", group: "danger", danger: true, onSelect: noop },
      ]}
    />
  );
}
