"use client";
import { useState } from "react";
import { Segmented } from "interspan/pages";

export default function SegmentedBasic() {
  const [tool, setTool] = useState("select");
  return (
    <Segmented
      label="Tool"
      value={tool}
      onChange={setTool}
      options={[
        { value: "select", label: "Select" },
        { value: "draw", label: "Draw" },
        { value: "track", label: "Track" },
      ]}
    />
  );
}
