"use client";
import { useState } from "react";
import { Award, Row, Rows, type AwardArt, type AwardTier } from "interspan/pages";

const PEOPLE: { value: string; title: string; description: string; earned: { art: AwardArt; name: string; count: number; tier: AwardTier }[] }[] = [
  { value: "maya", title: "Maya Patel", description: "Design", earned: [{ art: "medal", name: "MVP", count: 2, tier: "legendary" }, { art: "stopwatch", name: "On time", count: 6, tier: "epic" }] },
  { value: "alex", title: "Alex Chen", description: "Engineering", earned: [{ art: "branch", name: "Shipped", count: 12, tier: "rare" }, { art: "mug", name: "Early", count: 1, tier: "common" }] },
];

export default function RowsPeople() {
  const [chosen, setChosen] = useState("maya");
  return (
    <Rows
      label="Team"
      value={chosen}
      onChange={setChosen}
      items={PEOPLE.map(({ earned, ...person }) => ({
        ...person,
        avatar: { name: person.title, preview: <Row gap={16}>{earned.map((award) => <Award key={award.name} {...award} />)}</Row> },
      }))}
    />
  );
}
