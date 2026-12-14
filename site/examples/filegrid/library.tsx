"use client";
import { useState } from "react";
import { FileGrid } from "interspan/react";

export default function FileGridLibrary() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <FileGrid
      label="Images"
      selected={selected}
      onSelect={setSelected}
      onOpen={() => {}}
      items={[
        { key: "covers/", kind: "folder", name: "covers" },
        { key: "logos/", kind: "folder", name: "logos" },
        { key: "wordmark.svg", kind: "image", name: "wordmark.svg", src: "/icon.svg", meta: "2.1 KB" },
        { key: "notes.pdf", kind: "file", name: "notes.pdf", meta: "84 KB" },
      ]}
    />
  );
}
