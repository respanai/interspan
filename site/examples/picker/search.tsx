"use client";
import { useState } from "react";
import { Picker } from "interspan/react";

const providers = ["Anthropic", "OpenAI", "Google", "Mistral", "Meta", "Cohere", "xAI", "DeepSeek", "Groq", "Together", "Fireworks", "Bedrock"];

export default function PickerSearch() {
  const [picked, setPicked] = useState<string[]>(["Anthropic", "OpenAI"]);
  return (
    <Picker
      kind="many"
      label="Providers"
      noun="providers"
      value={picked}
      onChange={setPicked}
      options={providers.map((name) => ({ value: name, label: name }))}
    />
  );
}
