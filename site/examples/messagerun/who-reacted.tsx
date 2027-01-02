"use client";
import { Avatar, Inspector, InspectorSection, List, MessageReaction, MessageRun, MessageRunItem, Row, Text } from "interspan/pages";
import { useState } from "react";

const YOU = "Pat Reyes";
const names: Record<string, string> = { "👍": "Thumbs up", "❤️": "Heart", "👀": "Eyes" };

export default function WhoReacted() {
  const [given, setGiven] = useState<Record<string, string[]>>({ "👍": ["Li Wen", "Sam Okoro", YOU], "❤️": ["Li Wen"], "👀": ["Ana Duarte"] });
  const [shown, setShown] = useState("👍");
  const [isOpen, setIsOpen] = useState(false);
  const react = (emoji: string, pressed: boolean) => setGiven((now) => ({ ...now, [emoji]: pressed ? [...(now[emoji] ?? []), YOU] : (now[emoji] ?? []).filter((name) => name !== YOU) }));
  const left = Object.entries(given).filter(([, people]) => people.length);
  const everyone = [...new Set(left.flatMap(([, people]) => people))];
  const list = (people: string[], all?: boolean) => (
    <InspectorSection>
      <List variant="plain" items={people.map((name) => (
        <Row key={name} spread>
          <Avatar name={name} size="small" showName />
          {all ? <Text as="span">{left.filter(([, by]) => by.includes(name)).map(([emoji]) => emoji).join(" ")}</Text> : null}
        </Row>
      ))} />
    </InspectorSection>
  );
  return (
    <>
      <MessageRun role="user" author="Ana Duarte">
        <MessageRunItem
          reactions={left.map(([emoji, people]) => (
            <MessageReaction key={emoji} emoji={emoji} name={names[emoji] ?? emoji} users={people} pressed={people.includes(YOU)} onChange={(pressed) => react(emoji, pressed)}
              onShowPeople={() => {
                setShown(names[emoji] ?? emoji);
                setIsOpen(true);
              }} />
          ))}
        >
          The changes are ready to review.
        </MessageRunItem>
      </MessageRun>
      <Inspector
        open={isOpen}
        foot
        title="Reactions"
        onClose={() => setIsOpen(false)}
        views={{
          label: "Reactions",
          value: shown,
          onChange: setShown,
          tabs: [
            { name: "All", count: everyone.length, content: list(everyone, true) },
            ...left.map(([emoji, people]) => ({ name: names[emoji] ?? emoji, icon: emoji, count: people.length, content: list(people) })),
          ],
        }}
      />
    </>
  );
}
