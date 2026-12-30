import { createEffect, createMemo, createSignal, For, onCleanup, onMount, Show } from "solid-js";
import { Portal } from "solid-js/web";
import { flag } from "./flag";
import { dismissToast, pauseToasts, readNoToasts, readToasts, shownToasts, startToasts, watchToasts, type ToastEntry, type ToastTone } from "./toast-store";
import { keepToastsOnTop, toastHost, toastWords } from "./toast-host";
import { say } from "./words";

export { toast, type ToastOptions, type ToastTone } from "./toast-store";

/** Read out before the title, where the mark alone would say it. */
const toneWord = (tone: ToastTone) => (tone === "warning" ? say("Warning") : tone === "error" ? say("Error") : undefined);

/**
 * Where toasts show: the bottom end corner of the window, the newest nearest the corner, three at most. Put one at the root
 * of the app and call `toast` from anywhere.
 * They sit over an open Dialog and can be pressed there. F6 moves focus to them and back.
 */
export function Toaster() {
  const [all, setAll] = createSignal(readNoToasts());
  const shown = createMemo(() => shownToasts(all()));
  const ids = createMemo<string[]>((old) => {
    const next = shown().map((t) => t.id);
    return old.length === next.length && old.every((id, i) => id === next[i]) ? old : next;
  }, []);
  const [host, setHost] = createSignal<HTMLElement>();
  const hasAny = createMemo(() => ids().length > 0);

  // One element holds them for good, and moves: into the dialog that is open, since everything outside it is inert.
  onMount(() => {
    const el = toastHost();
    document.body.append(el);
    const stop = watchToasts(() => setAll(readToasts()));
    setAll(readToasts());
    setHost(el);
    startToasts();
    onCleanup(() => {
      stop();
      el.remove();
    });
  });
  createEffect(() => {
    const el = host();
    if (el && hasAny()) onCleanup(keepToastsOnTop(el));
  });

  // Only a new toast, or one that turned from loading to done, is read out. Progress that ticks is not.
  const [words, setWords] = createSignal({ polite: "", assertive: "" });
  const read = new Map<string, ToastTone>();
  createEffect(() => {
    const said = toastWords(all(), read, toneWord);
    if (said.polite || said.assertive) setWords(said);
  });
  createEffect(() => {
    if (!words().polite && !words().assertive) return;
    const timer = setTimeout(() => setWords({ polite: "", assertive: "" }), 1000);
    onCleanup(() => clearTimeout(timer));
  });

  return (
    <Show when={host()} keyed>
      {(el) => (
        <Portal mount={el}>
          <div class="interspan-visually-hidden" role="status">
            {words().polite}
          </div>
          <div class="interspan-visually-hidden" role="alert">
            {words().assertive}
          </div>
          <Show when={hasAny()}>
            <section
              class="interspan-toaster-list"
              aria-label={say("Notifications")}
              tabIndex={-1}
              onPointerEnter={() => pauseToasts(true)}
              onPointerLeave={(e) => !e.currentTarget.contains(document.activeElement) && pauseToasts(false)}
              onFocusIn={() => pauseToasts(true)}
              onFocusOut={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && pauseToasts(false)}
            >
              <For each={ids()}>{(id) => <Show when={shown().find((t) => t.id === id)}>{(entry) => <Toast entry={entry()} />}</Show>}</For>
            </section>
          </Show>
        </Portal>
      )}
    </Show>
  );
}

function Toast(props: { entry: ToastEntry }) {
  // It arrives once. A toast moved into a dialog that just opened, or back out of one, was there already.
  const [isArriving, setIsArriving] = createSignal(true);
  return (
    <div
      class="interspan-toast"
      role="group"
      aria-label={props.entry.title}
      data-tone={props.entry.tone}
      data-leaving={flag(props.entry.isLeaving)}
      data-arriving={flag(isArriving())}
      onAnimationEnd={(e) => e.target === e.currentTarget && setIsArriving(false)}
    >
      <Show when={props.entry.tone !== "note"}>
        <span class="interspan-toast-mark" aria-hidden="true" />
      </Show>
      <div class="interspan-toast-words">
        <p class="interspan-toast-title">
          <Show when={toneWord(props.entry.tone)}>
            <span class="interspan-visually-hidden">{toneWord(props.entry.tone)}: </span>
          </Show>
          {props.entry.title}
        </p>
        <Show when={props.entry.description}>
          <p class="interspan-toast-description">{props.entry.description}</p>
        </Show>
      </div>
      <Show when={props.entry.action}>
        {(action) => (
          <button
            type="button"
            class="interspan-toast-action"
            onClick={() => {
              const { onSelect } = action();
              if (props.entry.tone !== "loading") dismissToast(props.entry.id);
              onSelect();
            }}
          >
            {action().name}
          </button>
        )}
      </Show>
      <button type="button" class="interspan-toast-close" aria-label={say("Close")} onClick={() => dismissToast(props.entry.id)} />
    </div>
  );
}
