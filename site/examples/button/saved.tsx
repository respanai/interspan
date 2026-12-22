"use client";
import { useState } from "react";
import { Button } from "interspan/pages";

export default function ButtonSaved() {
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const save = () => {
    setState("saving");
    setTimeout(() => setState("saved"), 700);
    setTimeout(() => setState("idle"), 2700);
  };
  return (
    <Button variant="primary" pending={state === "saving"} saved={state === "saved"} onClick={save}>
      Save changes
    </Button>
  );
}
