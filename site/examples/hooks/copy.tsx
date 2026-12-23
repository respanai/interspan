"use client";
import { Button, Field, Row, useCopy } from "interspan/pages";

const KEY = "wk_live_4f9a2c81";

export default function Copy() {
  const [copied, copy] = useCopy(KEY);
  return (
    <Row gap={8} align="end">
      <Field label="Workspace key" name="key" defaultValue={KEY} />
      <Button variant="secondary" onClick={copy}>
        {copied ? "Copied" : "Copy"}
      </Button>
    </Row>
  );
}
