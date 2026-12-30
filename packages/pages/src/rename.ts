import { say } from "./words";
/** The save callback belongs to the name as it was when editing began. Throw to keep the draft and explain why. */
export type RenameOptions = {
  label: string;
  /** Hold a changing list in order during the edit. Return a cleanup to release it. */
  onStart?: () => (() => void) | void;
  onSave: (value: string) => void | Promise<void>;
};

/** One editing session. Keep its original name and callback through background updates. */
export function bindRename(
  input: HTMLInputElement,
  options: RenameOptions,
  close: (focus: boolean) => void,
  error: (message: string) => void,
) {
  const original = input.value;
  const release = options.onStart?.();
  let closed = false;
  let failed = false;
  const finish = () => {
    if (closed) return;
    closed = true;
    close(document.activeElement === input);
  };
  const save = async () => {
    if (closed || input.readOnly) return;
    const value = input.value.trim();
    if (value === original) return finish();
    input.readOnly = true;
    input.setAttribute("aria-busy", "true");
    try {
      await options.onSave(value);
      finish();
    } catch (reason) {
      if (closed) return;
      input.readOnly = false;
      input.removeAttribute("aria-busy");
      failed = true;
      error(reason instanceof Error ? reason.message : say("Could not rename. Try again."));
    }
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.isComposing || event.keyCode === 229 || (event.key !== "Enter" && event.key !== "Escape")) return;
    event.preventDefault();
    event.stopPropagation();
    if (input.readOnly || event.repeat) return;
    if (event.key === "Escape") finish();
    else void save();
  };
  const onInput = () => {
    if (failed) error("");
    failed = false;
  };
  const onBlur = () => {
    if (input.readOnly || closed) return;
    if (!input.value.trim()) finish();
    else if (!failed) void save();
  };
  input.addEventListener("keydown", onKey);
  input.addEventListener("input", onInput);
  input.addEventListener("blur", onBlur);
  input.focus({ preventScroll: true });
  input.select();
  input.scrollIntoView({ block: "nearest", inline: "nearest" });
  return () => {
    closed = true;
    input.removeEventListener("keydown", onKey);
    input.removeEventListener("input", onInput);
    input.removeEventListener("blur", onBlur);
    if (failed) error("");
    release?.();
  };
}
