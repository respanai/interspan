import { createSignal, createUniqueId, Show, type JSX } from "solid-js";
import type { ButtonSize, ButtonVariant } from "./button";
import { flag } from "./flag";
import { say } from "./words";

/** What was chosen, in a few words: the file's name, or how many. */
const chosenName = (files: File[]) => (files.length > 1 ? say("{files} files", { files: files.length }) : files[0]?.name);

/**
 * A Button that opens the file picker, with what was chosen beside it: the file's name, or "3 files". `accept` limits the
 * kinds ("image/png,image/jpeg"). The files chosen go to `onFiles`, and the picker is cleared so the same file can be
 * chosen again.
 */
export function FileButton(props: {
  /** small when left out, as Button. */
  size?: ButtonSize;
  /** How it looks. See the note over the component. */
  variant: Exclude<ButtonVariant, "bracket">;
  /** The kinds of file it takes: "image/png,image/jpeg". */
  accept: string;
  /** More than one file at a time. */
  multiple?: boolean;
  disabled?: boolean;
  /** The files are on their way: it says so and takes no press. */
  pending?: boolean;
  /** Runs with the files. */
  onFiles: (files: File[]) => void;
  /**
   * The files to name beside the button, owned by the page: give it when files also arrive another way (dropped on a
   * Dropzone) or are cleared after an upload. Left out, the button names its own last choice.
   */
  files?: File[];
  /** Show only the icon. The text remains the accessible name. */
  icon?: JSX.Element;
  children: string;
}) {
  let input!: HTMLInputElement;
  const nameId = createUniqueId();
  const [chosen, setChosen] = createSignal<File[]>([]);
  const name = () => chosenName(props.files ?? chosen());
  return (
    <span class="interspan-file-button">
      <input
        ref={input}
        class="interspan-visually-hidden"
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
        class="interspan-button"
        data-size={props.size ?? "small"}
        data-size-default={flag(props.size === undefined)}
        data-variant={props.variant}
        data-icon-only={props.icon ? "" : undefined}
        aria-label={props.icon ? props.children : undefined}
        disabled={props.disabled}
        // Busy, not gone: it keeps focus and its name, and a press does nothing.
        aria-disabled={props.pending || undefined}
        data-pending={props.pending ? "" : undefined}
        aria-busy={props.pending || undefined}
        aria-describedby={name() ? nameId : undefined}
        onClick={() => props.pending || input.click()}
      >
        {props.icon ? <span class="interspan-button-icon" data-side="only" aria-hidden="true">{props.icon}</span> : <span class="interspan-button-label">{props.children}</span>}
        {props.pending ? <span class="interspan-button-spinner" aria-hidden="true" /> : null}
      </button>
      <Show when={name()}>
        <span class="interspan-file-button-name" id={nameId}>
          {name()}
        </span>
      </Show>
    </span>
  );
}
