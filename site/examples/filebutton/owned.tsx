"use client";
import { useState } from "react";
import { Button, FileButton, Row } from "interspan/pages";

export default function FileButtonOwned() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <Row gap={16}>
      <FileButton size="small" variant="secondary" accept="application/pdf" multiple files={files} onFiles={setFiles}>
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
