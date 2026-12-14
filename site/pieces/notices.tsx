"use client";
import { Button, Callout, type CalloutTone } from "interspan/react";
import type { ReactNode } from "react";
import type { PieceProps } from "./beat";

const NOTICES: { tone: CalloutTone; text: string; action?: ReactNode }[] = [
  { tone: "warning", text: "This project has used 86% of its monthly budget.", action: <Button>Raise limit</Button> },
  { tone: "error", text: "3 requests failed in the last hour. The provider timed out.", action: <Button>View logs</Button> },
  { tone: "success", text: "Dataset ready. 1,240 clips labeled and checked." },
  { tone: "note", text: "Keys are shown once. Copy yours before you leave this page." },
];

/** One notice at a time, through every tone a callout has. */
export default function Notices({ beat }: PieceProps) {
  const n = NOTICES[beat % NOTICES.length]!;
  return (
    <div key={beat} className="wall-arrive">
      <Callout tone={n.tone} action={n.action}>
        {n.text}
      </Callout>
    </div>
  );
}
