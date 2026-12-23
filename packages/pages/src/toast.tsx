"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { flag } from "./flag";
import { dismissToast, pauseToasts, readNoToasts, readToasts, shownToasts, startToasts, watchToasts, type ToastEntry, type ToastTone } from "./toast-store";
import { keepToastsOnTop, toastHost, toastWords } from "./toast-host";
import { say } from "./words";

export { toast, type ToastOptions, type ToastTone } from "./toast-store";

/** Read out before the title, where the mark alone would say it. */
const toneWord = (tone: ToastTone) => (tone === "warning" ? say("Warning") : tone === "error" ? say("Error") : undefined);

const neverChanges = () => () => {};

/**
 * Where toasts show: the bottom end corner of the window, the newest nearest the corner, three at most. Put one at the root
 * of the app and call `toast` from anywhere.
 * They sit over an open Dialog and can be pressed there. F6 moves focus to them and back.
 */
export function Toaster() {
  const all = useSyncExternalStore(watchToasts, readToasts, readNoToasts);
  const shown = shownToasts(all);
  // One element holds them for good, and moves: into the dialog that is open, since everything outside it is inert.
  const host = useSyncExternalStore(neverChanges, toastHost, () => null);
  const hasAny = shown.length > 0;

  useEffect(() => {
    if (!host) return;
    document.body.append(host);
    startToasts();
    return () => host.remove();
  }, [host]);
  useEffect(() => (host && hasAny ? keepToastsOnTop(host) : undefined), [host, hasAny]);

  // Only a new toast, or one that turned from loading to done, is read out. Progress that ticks is not.
  const [words, setWords] = useState({ polite: "", assertive: "" });
  const read = useRef(new Map<string, ToastTone>());
  useEffect(() => {
    const said = toastWords(all, read.current, toneWord);
    if (said.polite || said.assertive) setWords(said);
  }, [all]);
  useEffect(() => {
    if (!words.polite && !words.assertive) return;
    const timer = setTimeout(() => setWords({ polite: "", assertive: "" }), 1000);
    return () => clearTimeout(timer);
  }, [words]);

  if (!host) return null;
  return createPortal(
    <>
      <div className="interspan-visually-hidden" role="status">
        {words.polite}
      </div>
      <div className="interspan-visually-hidden" role="alert">
        {words.assertive}
      </div>
      {hasAny ? (
        <section
          className="interspan-toaster-list"
          aria-label={say("Notifications")}
          tabIndex={-1}
          onPointerEnter={() => pauseToasts(true)}
          onPointerLeave={(e) => !e.currentTarget.contains(document.activeElement) && pauseToasts(false)}
          onFocus={() => pauseToasts(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && pauseToasts(false)}
        >
          {shown.map((entry) => (
            <Toast key={entry.id} entry={entry} />
          ))}
        </section>
      ) : null}
    </>,
    host,
  );
}

function Toast({ entry }: { entry: ToastEntry }) {
  const { action } = entry;
  // It arrives once. A toast moved into a dialog that just opened, or back out of one, was there already.
  const [isArriving, setIsArriving] = useState(true);
  return (
    <div
      className="interspan-toast"
      role="group"
      aria-label={entry.title}
      data-tone={entry.tone}
      data-leaving={flag(entry.isLeaving)}
      data-arriving={flag(isArriving)}
      onAnimationEnd={(e) => e.target === e.currentTarget && setIsArriving(false)}
    >
      {entry.tone === "note" ? null : <span className="interspan-toast-mark" aria-hidden="true" />}
      <div className="interspan-toast-words">
        <p className="interspan-toast-title">
          {toneWord(entry.tone) ? <span className="interspan-visually-hidden">{toneWord(entry.tone)}: </span> : null}
          {entry.title}
        </p>
        {entry.description ? <p className="interspan-toast-description">{entry.description}</p> : null}
      </div>
      {action ? (
        <button
          type="button"
          className="interspan-toast-action"
          onClick={() => {
            if (entry.tone !== "loading") dismissToast(entry.id);
            action.onSelect();
          }}
        >
          {action.name}
        </button>
      ) : null}
      <button type="button" className="interspan-toast-close" aria-label={say("Close")} onClick={() => dismissToast(entry.id)} />
    </div>
  );
}
