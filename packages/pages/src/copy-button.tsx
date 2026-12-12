"use client";
import { useRef, useState, type ReactNode } from "react";
import { Tooltip } from "./tooltip";
import { flag } from "./flag";

/**
 * Copies text. Where the clipboard API is refused (an insecure page, a frame without permission), the older
 * selection copy still works. Inside an open dialog the helper sits in the dialog, since the page behind is inert.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    (document.activeElement?.closest("dialog") ?? document.body).append(area);
    area.select();
    const isCopied = document.execCommand("copy");
    area.remove();
    return isCopied;
  }
}

/** Copies text, then holds a "copied" state for a moment. */
export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = () =>
    copyText(text).then((isCopied) => {
      if (!isCopied) return;
      clearTimeout(timer.current);
      setCopied(true);
      timer.current = setTimeout(() => setCopied(false), 1200);
    });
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
