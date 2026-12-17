"use client";
import { useState } from "react";
import { Dropzone, FileButton, Stack, Text } from "interspan/pages";

export default function DropzoneUpload() {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <Dropzone label="Drop to upload" onFiles={setFiles}>
      <Stack gap={16}>
        <Text size="body" tone="secondary">
          Drop images here, or choose them.
        </Text>
        <FileButton size="small" variant="secondary" accept="image/*" multiple files={files} onFiles={setFiles}>
          Choose images
        </FileButton>
      </Stack>
    </Dropzone>
  );
}
