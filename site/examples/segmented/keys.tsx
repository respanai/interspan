"use client";
import { useState } from "react";
import { Segmented } from "interspan/react";

export default function SegmentedKeys() {
  const [tool, setTool] = useState("select");
  return (
    <Segmented
      label="Tool"
      value={tool}
      onChange={setTool}
      options={[
        { value: "select", label: "Select", keys: "A" },
        { value: "draw", label: "Draw", keys: "I" },
        { value: "track", label: "Track", keys: "T" },
      ]}
    />
  );
}
