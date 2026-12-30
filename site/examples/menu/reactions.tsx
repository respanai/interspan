"use client";
import { useState } from "react";
import { Menu, MessageReaction, Row, Stack, Text } from "interspan/pages";

const quick = [{ emoji: "👍", name: "Thumbs up" }, { emoji: "❤️", name: "Heart" }, { emoji: "😂", name: "Laugh" }, { emoji: "👀", name: "Eyes" }, { emoji: "✅", name: "Check" }];
const groups = [
  { label: "Used most", icon: "👍", items: quick },
  { label: "Travel", icon: "✈️", items: [{ emoji: "🚀", name: "Rocket" }, { emoji: "🚲", name: "Bicycle" }] },
];
const choices = groups.flatMap((group) => group.items);

const more = <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1" /><circle cx="8" cy="8" r="1" /><circle cx="13" cy="8" r="1" /></svg>;

export default function MenuReactions() {
  const [mine, setMine] = useState<string[]>(["❤️"]);
  const react = (emoji: string, pressed: boolean) => setMine((now) => (pressed ? [...now, emoji] : now.filter((own) => own !== emoji)));
  return (
    <Stack gap={8}>
      <Row gap={8} align="center">
        <Text>The changes are ready to review.</Text>
        <Menu label="Actions" icon={more} reactions={{ quick, groups, selected: mine, onChange: react }} items={[{ name: "Reply", onSelect: () => {} }, { name: "Copy text", onSelect: () => {} }]} />
      </Row>
      <Row gap={4}>
        {choices.filter(({ emoji }) => mine.includes(emoji)).map(({ emoji, name }) => (
          <MessageReaction key={emoji} emoji={emoji} name={name} users={["You"]} pressed onChange={(pressed) => react(emoji, pressed)} />
        ))}
      </Row>
    </Stack>
  );
}
