"use client";
import { Button, EmojiPicker, Row } from "interspan/pages";
import { useState } from "react";

const quick = [{ emoji: "👍", name: "Thumbs up" }, { emoji: "❤️", name: "Heart" }, { emoji: "😂", name: "Laugh" }];
const groups = [
  { label: "Faces", icon: "🙂", items: [{ emoji: "😀", name: "Smile" }, { emoji: "🥳", name: "Party" }] },
  { label: "Travel", icon: "✈️", items: [{ emoji: "🚀", name: "Rocket" }, { emoji: "🚲", name: "Bicycle" }] },
];

export default function Reactions() {
  const [selected, change] = useState<string[]>([]);
  return <Row gap={8}>
    <EmojiPicker label="Add reaction" icon={<span>+</span>} groups={groups} selected={selected}
      quick={quick} onSelect={emoji => change([...selected, emoji])} />
    {selected.map(emoji => <Button key={emoji} size="small" onClick={() => change(selected.filter(item => item !== emoji))}>{emoji} 1</Button>)}
  </Row>;
}
