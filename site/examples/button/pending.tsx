"use client";
import { useState } from "react";
import { Button, Row } from "interspan/pages";

export default function ButtonPending() {
  const [isSaving, setIsSaving] = useState(false);
  const save = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 2000);
  };
  return (
    <Row>
      <Button variant="plain">Cancel</Button>
      <Button variant="primary" pending={isSaving} onClick={save}>
        Save changes
      </Button>
    </Row>
  );
}
