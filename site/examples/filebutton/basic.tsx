"use client";
import { useState } from "react";
import { FileButton, Row, Text } from "interspan/pages";

export default function FileButtonBasic() {
  const [name, setName] = useState("");
  return (
    <Row gap={16} align="center">
      <FileButton size="small" variant="primary" accept="image/png,image/jpeg" onFiles={(files) => setName(files[0]?.name ?? "")}>
        Upload image
      </FileButton>
      <Text size="label" tone="tertiary">
        {name || "PNG or JPEG"}
      </Text>
    </Row>
  );
}
