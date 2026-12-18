"use client";
import { useId, useRef, useState } from "react";
import type { ButtonSize, ButtonVariant } from "./button";

/** What was chosen, in a few words: the file's name, or how many. */
const chosenName = (files: File[]) => (files.length > 1 ? `${files.length} files` : files[0]?.name);

/**
 * A Button that opens the file picker, with what was chosen beside it: the file's name, or "3 files". `accept` limits the
 * kinds ("image/png,image/jpeg"). The files chosen go to `onFiles`, and the picker is cleared so the same file can be
 * chosen again.
 */
export function FileButton(props: {
  /** small when left out, as Button. */
  size?: ButtonSize;
  variant: Exclude<ButtonVariant, "bracket">;
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  pending?: boolean;
  onFiles: (files: File[]) => void;
  /**
   * The files to name beside the button, owned by the page: give it when files also arrive another way (dropped on a
   * Dropzone) or are cleared after an upload. Left out, the button names its own last choice.
   */
  files?: File[];
  children: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const [chosen, setChosen] = useState<File[]>([]);
  const name = chosenName(props.files ?? chosen);
  return (
    <span className="interspan-file-button">
      <input
        ref={input}
        className="interspan-visually-hidden"
        type="file"
        disabled={props.disabled || props.pending}
        tabIndex={-1}
        aria-hidden="true"
        accept={props.accept}
        multiple={props.multiple}
        onChange={(e) => {
          const files = Array.from(e.currentTarget.files ?? []);
          e.currentTarget.value = "";
          if (!files.length) return;
          setChosen(files);
          props.onFiles(files);
        }}
      />
      <button
        type="button"
        className="interspan-button"
        data-size={props.size ?? "small"}
        data-variant={props.variant}
        disabled={props.disabled || props.pending}
        data-pending={props.pending ? "" : undefined}
        aria-busy={props.pending || undefined}
        aria-describedby={name ? nameId : undefined}
        onClick={() => input.current?.click()}
      >
        <span className="interspan-button-label">{props.children}</span>
        {props.pending ? <span className="interspan-button-spinner" aria-hidden="true" /> : null}
      </button>
      {name ? (
        <span className="interspan-file-button-name" id={nameId}>
          {name}
        </span>
      ) : null}
    </span>
  );
}
