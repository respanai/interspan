"use client";
import { EmojiPicker, MessageQuote, MessageReaction, MessageRunItem, Row, Stack } from "interspan/pages";
import { useState } from "react";

const quick = [{ emoji: "👍", name: "Thumbs up" }, { emoji: "❤️", name: "Heart" }, { emoji: "😂", name: "Laugh" }];
const groups = [
  { label: "Faces", icon: "🙂", items: [{ emoji: "😀", name: "Smile" }, { emoji: "🥳", name: "Party" }] },
  { label: "Travel", icon: "✈️", items: [{ emoji: "🚀", name: "Rocket" }, { emoji: "🚲", name: "Bicycle" }] },
];
const choices = [...quick, ...groups.flatMap(group => group.items)];

export default function Reactions() {
  const [selected, change] = useState<string[]>(["❤️"]);
  return <Stack gap={8}>
    <MessageQuote author="Pat" excerpt="Can we simplify the review?" onOpen={() => document.querySelector(".interspan-message-run")?.scrollIntoView({ block: "center" })} />
    <MessageRunItem floatingActions actions={<EmojiPicker label="Add reaction" icon={<span>+</span>} groups={groups} selected={selected}
      quick={quick} onSelect={emoji => change([...selected, emoji])} />}>The changes are ready to review.</MessageRunItem>
    <Row gap={4}>
      {choices.filter(({ emoji }) => emoji === "👍" || selected.includes(emoji)).map(({ emoji, name }) =>
        <MessageReaction key={emoji} emoji={emoji} name={name} users={[...(emoji === "👍" ? ["Pat"] : []), ...(selected.includes(emoji) ? ["You"] : [])]}
          pressed={selected.includes(emoji)} onChange={active => change(active ? [...selected, emoji] : selected.filter(item => item !== emoji))} />)}
    </Row>
  </Stack>;
}
