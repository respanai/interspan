"use client";
import { useRef, useState, type ReactNode, type Ref } from "react";
import { Tooltip } from "./tooltip";
import { flag } from "./flag";
import { say } from "./words";
import { WordButton } from "./word-button";

/**
 * Copies text. Where the clipboard API is refused (an insecure page, a frame without permission), the older
 * selection copy still works. Inside an open dialog the helper sits in the dialog, since the page behind is inert.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // The selection copy moves focus to its helper; focus goes back where it was, with no scroll, and with a ring only if it had one.
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const hadRing = previous?.matches(":focus-visible") ?? false;
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    (document.activeElement?.closest("dialog") ?? document.body).append(area);
    area.select();
    const isCopied = document.execCommand("copy");
    area.remove();
    previous?.focus({ preventScroll: true, focusVisible: hadRing } as FocusOptions);
    return isCopied;
  }
}

/** Copies text, then holds a "copied" state for a moment. A function says the text when it is copied, for what changes with no drawing. */
export function useCopy(text: string | (() => string), onCopied?: () => void) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = () =>
    copyText(typeof text === "string" ? text : text()).then((isCopied) => {
      if (!isCopied) return;
      clearTimeout(timer.current);
      setCopied(true);
      onCopied?.();
      timer.current = setTimeout(() => setCopied(false), 1200);
    });
  return [copied, copy] as const;
}

/**
 * A button's words while it copies: its own words, then "Copied" for a moment. Both sit in one cell, so the button keeps
 * the width of the longer and nothing beside it moves. A second press restarts the moment and changes nothing on screen.
 */
export function CopyLabel(props: { isCopied: boolean; done?: string; children: ReactNode }) {
  return (
    <span className="interspan-button-label" data-swap="" data-copied={flag(props.isCopied)} aria-live="polite">
      <span>{props.children}</span>
      <span>{props.done ?? say("Copied")}</span>
    </span>
  );
}

/** A Button with `copy`: a plain button that copies the text and says so in its own width. */
export function CopyingButton({ ref, ...props }: { text: string; children: ReactNode; before: ReactNode; after: ReactNode; shared: Record<string, unknown>; ref?: Ref<HTMLButtonElement>; disabled?: boolean; onCopied?: () => void }) {
  const [copied, copy] = useCopy(props.text, props.onCopied);
  return (
    <button {...props.shared} ref={ref} type="button" disabled={props.disabled} onClick={copy}>
      {props.before}
      <CopyLabel isCopied={copied}>{props.children}</CopyLabel>
      {props.after}
    </button>
  );
}

/** The Copy button in a CodeBlock's corner, on the first line of code. It says "Copied" for a moment after a click. */
export function CopyButton(props: { text: string }) {
  const [copied, copy] = useCopy(props.text);
  return (
    <button className="interspan-code-copy" type="button" data-copy={props.text} data-copied={flag(copied)} onClick={copy}>
      <span aria-live="polite">{copied ? say("Copied") : say("Copy")}</span>
    </button>
  );
}

/** Code that copies itself on a click. A tooltip says so; once copied it says "Copied" and the chip turns to ink for a moment. */
export function CopyCode(props: { text: string; children: ReactNode }) {
  const [copied, copy] = useCopy(props.text);
  return (
    <Tooltip content={copied ? say("Copied") : say("Copy")} open={copied || undefined}>
      <WordButton className="interspan-code" data-copy={props.text} data-copied={flag(copied)} onClick={copy}>
        {props.children}
      </WordButton>
    </Tooltip>
  );
}

/**
 * A value in a line or a cell that copies itself on a click: an email, an id. A tooltip says so, with the whole of a value
 * that is shown short, and answers "Copied" in place. `text` is what it copies when that is not what it shows. For a name
 * from code use Code with `copy`.
 */
export function CopyText(props: {
  children: string;
  /** What it copies, when that is not what it shows. */
  text?: string;
}) {
  const text = props.text ?? props.children;
  const [copied, copy] = useCopy(text);
  return (
    <Tooltip content={copied ? say("Copied") : say("Copy")} detail={text === props.children ? undefined : text} open={copied || undefined}>
      <button className="interspan-copy-text" type="button" data-copied={flag(copied)} onClick={copy}>
        {props.children}
      </button>
    </Tooltip>
  );
}
