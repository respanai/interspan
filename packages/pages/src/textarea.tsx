"use client";
import { useCallback, type ComponentPropsWithoutRef, type Ref } from "react";

/**
 * React copies the words of a controlled textarea into the page as its child on every key, and each time every `:has()`
 * rule looks again, so a long page restyles whole as someone types. Only a form's reset reads that copy. So it is kept
 * aside, and written when the form resets.
 */
function keepWordsAside(el: HTMLTextAreaElement) {
  let words = el.defaultValue;
  Object.defineProperty(el, "defaultValue", { configurable: true, get: () => words, set: (next: string) => { words = next; } });
  const { form } = el;
  const write = () => { el.textContent = words; };
  form?.addEventListener("reset", write);
  return () => {
    form?.removeEventListener("reset", write);
    Reflect.deleteProperty(el, "defaultValue");
  };
}

/** The textarea under PromptBox, Field and Writing. It takes what a textarea takes. */
export function Textarea({ ref, ...props }: ComponentPropsWithoutRef<"textarea"> & { ref?: Ref<HTMLTextAreaElement> }) {
  const attach = useCallback((el: HTMLTextAreaElement) => {
    const release = keepWordsAside(el);
    const detach = typeof ref === "function" ? ref(el) : undefined;
    if (ref && typeof ref !== "function") ref.current = el;
    return () => {
      release();
      if (typeof detach === "function") detach();
      else if (typeof ref === "function") ref(null);
      else if (ref) ref.current = null;
    };
  }, [ref]);
  return <textarea {...props} ref={attach} />;
}
