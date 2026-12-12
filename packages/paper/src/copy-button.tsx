"use client";
import { useRef, useState, type ReactNode } from "react";
import { flag } from "./flag";

/** Copies text, then holds a "copied" state for a moment. */
function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = () => {
    void navigator.clipboard.writeText(text).then(() => {
      clearTimeout(timer.current);
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 1200);
    });
  };
  return [copied, copy] as const;
}

/** The Copy button in a CodeBlock's corner. */
export function CopyButton(props: { text: string }) {
  const [copied, copy] = useCopy(props.text);
  return (
    <button className="paper-code-copy" type="button" data-copy={props.text} onClick={copy}>
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

/** Code that copies itself on a click. It turns to ink for a moment and keeps its size. */
export function CopyCode(props: { text: string; children: ReactNode }) {
  const [copied, copy] = useCopy(props.text);
  return (
    <button className="paper-code" type="button" data-copy={props.text} data-copied={flag(copied)} onClick={copy} aria-label={`Copy ${props.text}`}>
      {props.children}
      <span className="paper-visually-hidden" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
