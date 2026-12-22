"use client";
import { useState } from "react";
import { Picker } from "interspan/pages";

const models = ["span-03", "span-02", "span-01", "gpt-5.5", "claude-opus-5.6", "claude-sonnet-5.6", "gemini-3-pro", "deepseek-v4"];

export default function PickerField() {
  const [model, setModel] = useState("");
  return (
    <Picker
      kind="one"
      variant="field"
      label="Model"
      name="model"
      placeholder="Choose a model"
      value={model}
      onChange={setModel}
      options={models.map((name) => ({ value: name, label: name }))}
      searchFor="Search, or type an exact name"
      allowTyped
    />
  );
}
