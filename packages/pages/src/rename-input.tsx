"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { bindRename, type RenameOptions } from "./rename";

export function RenameInput(props: {
  value: string;
  options: RenameOptions;
  onClose: (focus: boolean) => void;
  onError: (message: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [initial] = useState(props);
  const [invalid, setInvalid] = useState(false);
  useLayoutEffect(() => bindRename(input.current!, initial.options, initial.onClose, message => {
    setInvalid(Boolean(message));
    initial.onError(message);
  }), [initial]);
  return <input ref={input} className="interspan-rename-input" type="text" autoComplete="off"
    aria-label={initial.options.label} aria-invalid={invalid || undefined} defaultValue={initial.value} />;
}
