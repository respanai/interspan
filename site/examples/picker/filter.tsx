"use client";
import { useState } from "react";
import { Picker, Row } from "interspan/pages";

export default function PickerFilter() {
  const [team, setTeam] = useState("acme");
  const [sources, setSources] = useState<string[]>(["openai", "google"]);
  return (
    <Row gap={8}>
      <Picker
        kind="one"
        label="Team"
        all="All teams"
        value={team}
        onChange={setTeam}
        options={[
          { value: "acme", label: "Acme" },
          { value: "north", label: "North" },
        ]}
      />
      <Picker
        kind="many"
        label="Source"
        all="All sources"
        value={sources}
        onChange={setSources}
        options={[
          { value: "openai", label: "OpenAI", count: 48210 },
          { value: "anthropic", label: "Anthropic", count: 9120 },
          { value: "google", label: "Google", count: 640 },
        ]}
      />
    </Row>
  );
}
