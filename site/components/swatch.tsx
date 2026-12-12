"use client";
import { Tooltip, useCopy, type ColorName } from "interspan/pages";

/** A color chip that copies its variable. */
export function Swatch(props: { name: ColorName }) {
  const text = `var(--interspan-color-${props.name})`;
  const [copied, copy] = useCopy(text);
  return (
    <Tooltip content={copied ? "Copied" : "Copy"} open={copied || undefined}>
      <button type="button" className="swatch" data-copied={copied ? "" : undefined} aria-label={text} style={{ background: text }} onClick={copy} />
    </Tooltip>
  );
}
