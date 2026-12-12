"use client";
import { useState } from "react";
import type { ColorName } from "@respan/paper";

export function Swatch(props: { name: ColorName }) {
  const [copied, setCopied] = useState(false);
  const text = `var(--paper-color-${props.name})`;
  return (
    <button
      type="button"
      className="swatch"
      data-copied={copied ? "" : undefined}
      aria-label={`Copy ${text}`}
      style={{ background: `var(--paper-color-${props.name})` }}
      onClick={() =>
        void navigator.clipboard.writeText(text).then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1200);
        })
      }
    />
  );
}
