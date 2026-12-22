"use client";
import { useState } from "react";
import { Picker, Row, Text } from "interspan/pages";

const names = ["Acme", "Globex", "Initech"];

export default function PickerCrumb() {
  const [project, setProject] = useState("Acme");
  return (
    <Row gap={4}>
      <Text size="body">{project}</Text>
      <Picker kind="one" label="Switch project" value={project} onChange={setProject} options={names.map((name) => ({ value: name, label: name }))} icon={<UpDown />} />
    </Row>
  );
}

function UpDown() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="m5 6 3-3 3 3M5 10l3 3 3-3" />
    </svg>
  );
}
