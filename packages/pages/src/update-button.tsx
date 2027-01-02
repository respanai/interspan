"use client";
import { useLayoutEffect, useRef } from "react";
import { PixelCanvas } from "./pixel-canvas";
import { updatePickaxe } from "./pixel-pickaxe";
import { fitUpdate } from "./update-fit";

/** A new version of the app waits. */
export type PageUpdate = {
  /** What pressing it does, in full: "Reload to update". */
  name: string;
  /** The same in one word, for a header: "Update". */
  short: string;
  onSelect: () => void;
};

/** The way to a new version, as a Page shows it: over the account in the sidebar and the menu, and in the header where there is no sidebar. */
export function UpdateButton(props: { update: PageUpdate; place: "row" | "header" }) {
  const button = useRef<HTMLButtonElement>(null);
  const isInHeader = props.place === "header";
  useLayoutEffect(() => (isInHeader && button.current ? fitUpdate(button.current) : undefined), [isInHeader, props.update.short]);
  return (
    <button ref={button} type="button" className="interspan-update" data-place={props.place} aria-label={isInHeader ? props.update.name : undefined} onClick={() => props.update.onSelect()}>
      <PixelCanvas className="interspan-update-pixels" picture={updatePickaxe} />
      <span className="interspan-update-name">{isInHeader ? props.update.short : props.update.name}</span>
    </button>
  );
}
