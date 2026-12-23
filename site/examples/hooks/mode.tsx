"use client";
import { chooseMode, Segmented, Stack, Text, useMode, useModeChoice, type ModeChoice } from "interspan/pages";

export default function ModeOfThePage() {
  const mode = useMode();
  const choice = useModeChoice();
  return (
    <Stack gap={16}>
      <Segmented
        label="Mode"
        options={[
          { label: "System", value: "system" },
          { label: "Light", value: "light" },
          { label: "Dark", value: "dark" },
        ]}
        value={choice ?? "system"}
        onChange={(value) => chooseMode(value as ModeChoice)}
      />
      <Text size="body" tone="secondary">
        {mode === "dark" ? "The page is dark" : "The page is light"}
      </Text>
    </Stack>
  );
}
