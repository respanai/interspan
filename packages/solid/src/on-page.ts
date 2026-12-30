import { createSignal, onMount, type Accessor } from "solid-js";

/**
 * Whether an element stands on the page yet. Made inside a row that is drawn again, its first effects run before the row
 * is put in, and a dialog can't open until then.
 */
export function createOnPage(element: Accessor<HTMLElement>): Accessor<boolean> {
  const [isOnPage, setIsOnPage] = createSignal(false);
  onMount(() => {
    if (element().isConnected) setIsOnPage(true);
    else queueMicrotask(() => setIsOnPage(element().isConnected));
  });
  return isOnPage;
}
