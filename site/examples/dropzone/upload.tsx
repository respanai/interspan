"use client";
import { useState } from "react";
import { Dropzone, FileButton, Stack, Text } from "interspan/react";

export default function DropzoneUpload() {
  const [names, setNames] = useState<string[]>([]);
  return (
    <Dropzone label="Drop to upload" onFiles={(files) => setNames(files.map((file) => file.name))}>
      <Stack gap={16}>
        <Text size="body" tone="secondary">
          {names.length ? `Chose ${names.join(", ")}` : "Drop images here, or choose them."}
        </Text>
        <FileButton size="small" variant="secondary" accept="image/*" multiple onFiles={(files) => setNames(files.map((file) => file.name))}>
          Choose images
        </FileButton>
      </Stack>
    </Dropzone>
  );
}
