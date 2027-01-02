"use client";
import { useState } from "react";
import { Stack, Text } from "interspan/pages";
import { RadarChart, type RadarParts } from "interspan/charts";

const parts: RadarParts = [
  { name: "Accuracy", value: 82 },
  { name: "Speed", value: 31 },
  { name: "Cost", value: 58 },
  { name: "Recall", value: null },
  { name: "Safety", value: 90 },
  { name: "Tool use", value: 64 },
];
const means: Record<string, string> = {
  Accuracy: "Answers a person marked right",
  Speed: "Time to the first word",
  Cost: "Spend for each answer",
  Recall: "No test set yet",
  Safety: "Attacks turned down",
  "Tool use": "Calls that did not fail",
};

export default function RadarChartChoose() {
  const [chosen, setChosen] = useState("Accuracy");
  return (
    <Stack gap={24}>
      <RadarChart label="Support agent, last 90 days" names={{ own: "Support agent", middle: "Typical agent" }} data={parts} value={chosen} onChange={setChosen} />
      <Text size="label" tone="secondary">
        {means[chosen]}
      </Text>
    </Stack>
  );
}
