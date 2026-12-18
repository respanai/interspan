"use client";
import { useState } from "react";
import { Button, FileButton, Row } from "interspan/pages";

export default function FileButtonOwned() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <Row gap={16}>
      <FileButton size="small" variant="plain" icon={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeLinecap="round"><path d="m13 7-6 6a3.5 3.5 0 0 1-5-5l6-6a2.5 2.5 0 0 1 3.5 3.5l-6 6a1.5 1.5 0 0 1-2-2l5-5" /></svg>} accept="application/pdf" multiple files={files} onFiles={setFiles}>
        Choose PDFs
      </FileButton>
      {files.length ? (
        <Button size="small" variant="plain" onClick={() => setFiles([])}>
          Clear
        </Button>
      ) : null}
    </Row>
  );
}
