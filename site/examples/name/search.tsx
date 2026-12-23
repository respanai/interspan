"use client";
import { Field, Name, Stack, Text } from "interspan/pages";
import { useState } from "react";

const MODELS = [
  { name: "Claude Opus 5.5", code: "claude-opus-5-5" },
  { name: "Claude Haiku 5.5", code: "claude-haiku-5-5" },
  { name: "Gemini 3 Pro", code: "gemini-3-pro" },
];

export default function NameSearch() {
  const [query, setQuery] = useState("5-5");
  return (
    <Stack gap={16}>
      <Field label="Model" name="model" value={query} onChange={setQuery} />
      {MODELS.map((model) => (
        <Text key={model.code} size="body">
          <Name {...model} match={query} />
        </Text>
      ))}
    </Stack>
  );
}
