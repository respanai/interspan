/** How long typing rests before a search goes out. */
const REST = 200;

export type Loaded<T> = {
  status: "idle" | "loading" | "ready" | "failed";
  /** What the last search found. While the next one runs it stays, so the list never blinks. */
  options: readonly T[] | null;
};

/**
 * Finds options as someone types: it waits for a rest in the typing, drops an answer that comes after a newer question,
 * and says how it stands through `onChange`. With no words there is nothing to find, and it stands idle.
 */
export function optionLoader<T>(onChange: (now: Loaded<T>) => void) {
  let now: Loaded<T> = { status: "idle", options: null };
  let timer: ReturnType<typeof setTimeout> | undefined;
  let request: AbortController | undefined;
  const set = (next: Loaded<T>) => onChange((now = next));
  const cancel = () => {
    clearTimeout(timer);
    request?.abort();
  };
  return {
    find(words: string, load: (words: string, signal: AbortSignal) => Promise<readonly T[]>, rest = REST) {
      cancel();
      if (!words) return set({ status: "idle", options: null });
      set({ status: "loading", options: now.options });
      const mine = (request = new AbortController());
      timer = setTimeout(async () => {
        try {
          const options = await load(words, mine.signal);
          if (!mine.signal.aborted) set({ status: "ready", options });
        } catch {
          if (!mine.signal.aborted) set({ status: "failed", options: null });
        }
      }, rest);
    },
    stop: cancel,
  };
}
