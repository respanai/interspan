"use client";
import { useRef, useState, type ReactNode } from "react";
import { Tooltip } from "./tooltip";
import { flag } from "./flag";

/** Copies text, then holds a "copied" state for a moment. */
export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const done = () => {
    clearTimeout(timer.current);
    setCopied(true);
    timer.current = setTimeout(() => setCopied(false), 1200);
  };
  // Where the clipboard API is refused (an insecure page, a frame without permission), the older selection copy still works.
  const fallback = () => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const isCopied = document.execCommand("copy");
    area.remove();
    if (isCopied) done();
  };
  const copy = () => {
    if (!navigator.clipboard) return fallback();
    navigator.clipboard.writeText(text).then(done, fallback);
  };
  return [copied, copy] as const;
}

/** The Copy button in a CodeBlock's corner, on the first line of code. It says "Copied" for a moment after a click. */
export function CopyButton(props: { text: string }) {
  const [copied, copy] = useCopy(props.text);
  return (
    <button className="interspan-code-copy" type="button" data-copy={props.text} data-copied={flag(copied)} onClick={copy}>
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

/** Code that copies itself on a click. A tooltip says so; once copied it says "Copied" and the chip turns to ink for a moment. */
export function CopyCode(props: { text: string; children: ReactNode }) {
  const [copied, copy] = useCopy(props.text);
  return (
    <Tooltip content={copied ? "Copied" : "Copy"} open={copied || undefined}>
      <button className="interspan-code" type="button" data-copy={props.text} data-copied={flag(copied)} onClick={copy}>
        {props.children}
      </button>
    </Tooltip>
  );
}
