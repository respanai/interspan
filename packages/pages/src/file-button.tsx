"use client";
import { useRef } from "react";
import type { ButtonSize, ButtonVariant } from "./button";

/**
 * A Button that opens the file picker. `accept` limits the kinds ("image/png,image/jpeg"). The files chosen go to
 * `onFiles`, and the picker is cleared so the same file can be chosen again.
 */
export function FileButton(props: {
  /** small when left out, as Button. */
  size?: ButtonSize;
  variant: Exclude<ButtonVariant, "bracket">;
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  children: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input
        ref={input}
        className="interspan-visually-hidden"
        type="file"
        tabIndex={-1}
        aria-hidden="true"
        accept={props.accept}
        multiple={props.multiple}
        onChange={(e) => {
          const files = Array.from(e.currentTarget.files ?? []);
          e.currentTarget.value = "";
          if (files.length) props.onFiles(files);
        }}
      />
      <button
        type="button"
        className="interspan-button"
        data-size={props.size ?? "small"}
        data-variant={props.variant}
        disabled={props.disabled}
        onClick={() => input.current?.click()}
      >
        <span className="interspan-button-label">{props.children}</span>
      </button>
    </>
  );
}
