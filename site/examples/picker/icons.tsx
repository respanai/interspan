"use client";
import { useState } from "react";
import { Picker, ProviderLogo, type ProviderName } from "interspan/pages";

const providers: { name: ProviderName; label: string }[] = [
  { name: "anthropic", label: "Anthropic" },
  { name: "openai", label: "OpenAI" },
  { name: "google", label: "Google" },
  { name: "mistral", label: "Mistral" },
  { name: "meta", label: "Meta" },
  { name: "deepseek", label: "DeepSeek" },
  { name: "xai", label: "xAI" },
];

export default function PickerIcons() {
  const [provider, setProvider] = useState("anthropic");
  return (
    <Picker
      kind="one"
      label="Provider"
      value={provider}
      onChange={setProvider}
      options={[
        { value: "", label: "Any provider" },
        ...providers.map((p) => ({ value: p.name, label: p.label, icon: <ProviderLogo name={p.name} decorative /> })),
      ]}
    />
  );
}
