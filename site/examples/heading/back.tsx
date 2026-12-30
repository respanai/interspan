"use client";
import { Heading, Menu } from "interspan/pages";

const more = <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1" /><circle cx="8" cy="8" r="1" /><circle cx="13" cy="8" r="1" /></svg>;

export default function HeadingBack() {
  return (
    <Heading
      title="Pat Kim"
      back={{ name: "All chats", href: "#chats" }}
      actions={<Menu label="Chat actions" icon={more} align="end" items={[{ name: "Mute", onSelect: () => {} }, { name: "Mark unread", onSelect: () => {} }]} />}
    />
  );
}
