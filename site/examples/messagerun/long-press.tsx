"use client";
import { Menu, MessageReaction, MessageRun, MessageRunItem } from "interspan/pages";
import { useState } from "react";

const quick = [{ emoji: "👍", name: "Thumbs up" }, { emoji: "❤️", name: "Heart" }, { emoji: "😂", name: "Laugh" }, { emoji: "👀", name: "Eyes" }, { emoji: "✅", name: "Check" }];
const groups = [
  { label: "Used most", icon: "👍", items: quick },
  { label: "Travel", icon: "✈️", items: [{ emoji: "🚀", name: "Rocket" }, { emoji: "🚲", name: "Bicycle" }] },
];
const more = <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1" /><circle cx="8" cy="8" r="1" /><circle cx="13" cy="8" r="1" /></svg>;

export default function MessageRunLongPress() {
  const [mine, setMine] = useState<string[]>([]);
  const react = (emoji: string, pressed: boolean) => setMine((now) => (pressed ? [...now, emoji] : now.filter((own) => own !== emoji)));
  return (
    <MessageRun role="user" author="Pat Reyes">
      <MessageRunItem
        floatingActions
        actions={<Menu longPress label="Actions" icon={more} reactions={{ quick, groups, selected: mine, onChange: react }} items={[{ name: "Reply in thread", onSelect: () => {} }, { name: "Copy text", onSelect: () => {} }]} />}
        reactions={groups.flatMap((group) => group.items).filter(({ emoji }, at, all) => mine.includes(emoji) && all.findIndex((other) => other.emoji === emoji) === at).map(({ emoji, name }) => (
          <MessageReaction key={emoji} emoji={emoji} name={name} users={["You"]} pressed onChange={(pressed) => react(emoji, pressed)} />
        ))}
      >
        On a phone, rest a finger here. See the <a href="#review">review</a>.
      </MessageRunItem>
    </MessageRun>
  );
}
