"use client";
import type { AriaAttributes, KeyboardEvent, ReactNode } from "react";

/** Enter and Space press it, once however long they are held, as they do a button. */
function pressByKey(e: KeyboardEvent<HTMLElement>) {
  if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
  e.preventDefault();
  if (!e.repeat) e.currentTarget.click();
}

/**
 * Words of a line that are a button. A <button> is one box whatever its display says, so words that wrap in it stand on
 * their last line and run over what is above. These wrap as a link's do, line by line.
 */
export function WordButton(props: { className: string; onClick?: () => void; children: ReactNode; "aria-current"?: AriaAttributes["aria-current"]; "data-copy"?: string; "data-copied"?: "" }) {
  return <span {...props} role="button" tabIndex={0} onKeyDown={pressByKey} />;
}
