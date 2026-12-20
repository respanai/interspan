import { createSignal, onCleanup, onMount, untrack } from "solid-js";
import { bindRename, type RenameOptions } from "./rename";

export function RenameInput(props: {
  value: string;
  options: RenameOptions;
  onClose: (focus: boolean) => void;
  onError: (message: string) => void;
}) {
  let input!: HTMLInputElement;
  const { value, options, onClose, onError } = untrack(() => ({ ...props }));
  const [invalid, setInvalid] = createSignal(false);
  onMount(() => {
    onCleanup(bindRename(input, options, onClose, (message) => {
      setInvalid(Boolean(message));
      onError(message);
    }));
  });
  return (
    <input
      ref={input}
      class="interspan-rename-input"
      type="text"
      value={value}
      aria-label={options.label}
      aria-invalid={invalid() || undefined}
      autocomplete="off"
    />
  );
}
