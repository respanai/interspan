import { createOnPage } from "./on-page";
import { createEffect, createSignal, createUniqueId, Match, on, onCleanup, Show, Switch, type JSX } from "solid-js";
import { holdPage } from "./hold";
import { Text } from "./text";
import { Button } from "./button";
import { Controls } from "./layout";
import { ScrollArea } from "./scroll-area";
import { ClearFieldError, FieldError, FieldErrors } from "./field-error";
import { Tabs, type TabsProps } from "./tabs";
import { flag } from "./flag";
import { say, type Word } from "./words";
import { focusField, holdTop, reopen, writtenIn } from "./dialog-place";
import { isSpent } from "./press";

type Shared = {
  /** Whether it is open. */
  open: boolean;
  /** What the task is. For a confirm, the question. */
  title: string;
  /** One line under the title: what it is about, such as a brief's market and audience. */
  description?: string;
};

type Base = Shared & {
  /** Asks to close, for the page to set `open` to false: on Escape, the cross, a press on the veil, Cancel, Done, or a
   * confirm or submit that worked. A page that leaves `open` as it is keeps the card as it is. */
  onClose: () => void;
  /** Read out for the cross. */
  closeLabel?: string;
};

/** A task: anything in the body, its buttons in `actions`, the one it is for first. */
type TaskDialog = Base & {
  /** What it is for. See the note over the component. */
  kind?: "task";
  /** measure (the default) for a short task, wide for one that holds more (a table), page for a brief of its own. */
  width?: DialogWidth;
  /** Its buttons, set in a row 40 under the body. */
  actions?: JSX.Element;
} & (
    | { children: JSX.Element; views?: never }
    | {
        /** Views of one thing, as tabs held in the head: the names stay put and the open view scrolls under them. */
        views: TabsProps extends infer T ? (T extends unknown ? Omit<T, "variant" | "scroll"> : never) : never;
        children?: never;
      }
  );

/** A form: its fields in the body; Submit and Cancel are drawn for you. The card stays open, Submit held, while
 * `onSubmit` runs, closes when it resolves, and shows what went wrong over the buttons when it throws. A refusal about
 * one field is thrown as `new FieldError({ name: message })`: it shows under that field instead, and focus goes there.
 * A press on the veil closes it only while nothing has been written in it. */
type FormDialog = Base & {
  /** What it is for. See the note over the component. */
  kind: "form";
  width?: DialogWidth;
  /** The words of the button that sends it. */
  submitLabel: string;
  /** Runs with what was written. */
  onSubmit: (data: FormData) => unknown;
  children: JSX.Element;
};

/** A question before a step that is hard to take back. Focus starts on Cancel, or on its first field, and Enter
 * never takes the step: only its button does. While `onConfirm` runs the card cannot be closed; it closes when it resolves and shows the error in place when it throws. */
type ConfirmDialog = Base & {
  /** What it is for. See the note over the component. */
  kind: "confirm";
  /** What happens if they go ahead, in one line. */
  consequence: string;
  /** The words of the button that goes ahead. */
  confirmLabel: string;
  /** danger for a step that deletes or cannot be undone, primary for one that can. */
  tone: "danger" | "primary";
  /** Under the consequence: what changes, as `Properties` with a `before`, or a field the step needs. */
  children?: JSX.Element;
  /** Takes the step, with what its fields hold. A refusal about one field is thrown as a `FieldError`. */
  onConfirm: (data: FormData) => unknown;
};

/** A secret shown once, such as a new key: its name over the value, with Copy, and Done. Nothing closes it until the
 * value is copied, by Copy or by hand, so it is never lost. No cross: Done is the way out. */
type SecretDialog = Omit<Base, "description" | "closeLabel"> & {
  /** What it is for. See the note over the component. */
  kind: "secret";
  /** The value shown once, to copy. */
  secret: string;
  /** The secret's own name, over its value. */
  label: string;
  /** Why to copy it now, in one line under the title. */
  note: string;
  description?: never;
  closeLabel?: never;
};

/** A card the page holds open until something changes, such as an account without access over the app it can't use
 * yet. No cross; Escape and the veil do nothing. Its only way out is its own `actions`, and the page closes it by
 * setting `open` to false. */
type HeldDialog = Shared & {
  /** What it is for. See the note over the component. */
  kind: "held";
  width?: DialogWidth;
  children: JSX.Element;
  /** Its buttons, the one it is for first. They are the only way on. */
  actions: JSX.Element;
  onClose?: never;
  closeLabel?: never;
};

export type DialogWidth = "measure" | "wide" | "page";
export type DialogProps = TaskDialog | FormDialog | ConfirmDialog | SecretDialog | HeldDialog;

const FIRST_FIELD = ".interspan-dialog-form :is(input:not([type=hidden]), textarea, select, [role=combobox]):not(:disabled)";
const FALLBACK_ERROR: Word = "Could not finish. Try again.";

/** The secret under its name, in one line, with Copy at its end. Copying the whole of it by hand counts too. */
function SecretField(props: { label: string; secret: string; isCopied: boolean; onCopied: () => void }) {
  const id = createUniqueId();
  return (
    <Controls size="small">
      <div class="interspan-field" data-mono="">
        <label for={id}>{props.label}</label>
        <input
          id={id}
          type="text"
          readOnly
          spellcheck={false}
          autocomplete="off"
          value={props.secret}
          onFocus={(e) => e.currentTarget.select()}
          onCopy={(e) => {
            const { selectionStart, selectionEnd, value } = e.currentTarget;
            if (selectionStart === 0 && selectionEnd === value.length) props.onCopied();
          }}
        />
      </div>
      <Button variant={props.isCopied ? "secondary" : "primary"} copy={props.secret} onCopied={props.onCopied} data-dialog-copy="">
        {say("Copy")}
      </Button>
    </Controls>
  );
}

/**
 * A card of paper over the page for one short task. Never full screen. The page owns whether it is open: every way out
 * asks through `onClose`, and the card leaves when `open` turns false. It can stand anywhere, inside a form too.
 * Its head holds still while a long body scrolls. When it closes, focus goes back to what opened it.
 * `kind` picks what it is for: a task (the default), a form, a confirm, a secret shown once, or a card held open.
 */
export function Dialog(props: DialogProps) {
  let dialog!: HTMLDialogElement;
  const id = createUniqueId();
  const kind = () => props.kind ?? "task";
  const [isPending, setIsPending] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [fieldErrors, setFieldErrors] = createSignal<Readonly<Record<string, string>>>({});
  // The card's padding is on an inner wrapper, so the dialog element itself is only the veil.
  // A press closes it only when it both starts and ends there: selecting text and letting go outside keeps it open.
  let isPressOnVeil = false;
  // What a form held when it opened: once something is written, a press on the veil no longer throws it away.
  let opened = "";
  const [isCopied, setIsCopied] = createSignal(false);
  const isHeld = () => kind() === "held";
  // A secret holds the card until it has been copied; then it closes like any other.
  const isLocked = () => isHeld() || (kind() === "secret" && !isCopied());
  // Asked since it opened: when the page answers, `onClose` has already run. Asking now: the close that follows is the same one.
  let hasAsked = false;
  let isAsking = false;
  const ask = () => {
    if (!dialog.open) return;
    hasAsked = true;
    isAsking = true;
    requestAnimationFrame(() => (isAsking = false));
    props.onClose?.();
  };
  // Taken off the page while open: closing first gives focus back to what opened it.
  onCleanup(() => dialog?.open && dialog.close());
  holdPage(() => props.open);
  const isOnPage = createOnPage(() => dialog);
  createEffect(
    on([() => props.open && isOnPage(), kind], ([isOpen, k]) => {
      if (isOpen && !dialog.open) {
        setError(null);
        setFieldErrors({});
        setIsPending(false);
        setIsCopied(false);
        hasAsked = false;
        dialog.showModal();
        opened = writtenIn(dialog);
        // Focus never starts on the cross. A secret starts on Copy. A confirm starts on its first field, or on Cancel; views start on the open view's tab; anything else on
        // the first thing to fill in or press (a hidden or disabled field takes no focus, so it is passed over). A dialog with
        // nothing to press holds focus itself, so no ring shows.
        const start =
          k === "secret"
            ? dialog.querySelector<HTMLElement>("[data-dialog-copy]")
            : k === "confirm"
            ? (dialog.querySelector<HTMLElement>(FIRST_FIELD) ?? dialog.querySelector<HTMLElement>("[data-dialog-cancel]"))
            : (dialog.querySelector<HTMLElement>('.interspan-dialog-body [role="tab"][aria-selected="true"]') ??
              dialog.querySelector<HTMLElement>(".interspan-dialog-content :is(input:not([type=hidden]), textarea, select, button, a[href], [tabindex='0']):not(:disabled, [tabindex='-1']), .interspan-dialog-actions :is(button, a[href]):not(:disabled)"));
        (start ?? dialog).focus();
        // A name or an amount already filled in is chosen whole, so typing replaces it.
        if (start instanceof HTMLInputElement) start.select();
      }
      if (!isOpen && dialog.open) dialog.close();
    }),
  );
  createEffect(() => {
    if (props.open && isOnPage() && dialog.open) onCleanup(holdTop(dialog));
  });

  const run = async (step: () => unknown) => {
    setError(null);
    setFieldErrors({});
    setIsPending(true);
    try {
      await step();
      setIsPending(false);
      ask();
    } catch (caught) {
      setIsPending(false);
      if (caught instanceof FieldError) {
        setFieldErrors(caught.fields);
        // Focus goes to the first field that was refused, in the order they stand.
        requestAnimationFrame(() => focusField(dialog, caught.fields));
        return;
      }
      setError(caught instanceof Error && caught.message ? caught.message : say(FALLBACK_ERROR));
      // The pressed button was held while the step ran, so focus left it: give it back, to try again.
      requestAnimationFrame(() => dialog.querySelector<HTMLElement>("[data-dialog-primary]")?.focus());
    }
  };

  const clearField = (name: string) =>
    setFieldErrors((all) => (name in all ? Object.fromEntries(Object.entries(all).filter(([k]) => k !== name)) : all));
  const formId = `${id}-form`;
  /** The fields of a form or a confirm, which send what they hold to `onStep`. */
  const Fields = (fields: { size: "small" | "large"; onStep: (data: FormData) => unknown; children: JSX.Element }) => (
    <form
      id={formId}
      class="interspan-dialog-form interspan-sized"
      data-size={fields.size}
      data-size-default=""
      onSubmit={(e) => {
        e.preventDefault();
        // A form this card was written in has not been sent.
        e.stopPropagation();
        const data = new FormData(e.currentTarget);
        if (!isPending()) void run(() => fields.onStep(data));
      }}
      onKeyDown={(e) => {
        if (kind() === "confirm" && e.key === "Enter" && e.target instanceof HTMLInputElement) e.preventDefault();
      }}
      // Writing in a refused field takes its message away.
      onInput={(e) => clearField((e.target as HTMLInputElement).name)}
    >
      <ClearFieldError.Provider value={clearField}>
        <FieldErrors.Provider value={fieldErrors}>{fields.children}</FieldErrors.Provider>
      </ClearFieldError.Provider>
    </form>
  );
  const Body = () => (
    <Switch fallback={(props as TaskDialog | HeldDialog).children}>
      <Match when={props.kind === "confirm" && props}>
        {(p) => (
          <>
            <Text size="body" tone="secondary" id={`${id}-note`}>
              {p().consequence}
            </Text>
            <Fields size="small" onStep={(data) => p().onConfirm(data)}>
              {p().children}
            </Fields>
          </>
        )}
      </Match>
      <Match when={props.kind === "secret" && props}>
        {(p) => <SecretField label={p().label} secret={p().secret} isCopied={isCopied()} onCopied={() => setIsCopied(true)} />}
      </Match>
      <Match when={props.kind === "form" && props}>
        {(p) => (
          <Fields size="large" onStep={(data) => p().onSubmit(data)}>
            {p().children}
          </Fields>
        )}
      </Match>
    </Switch>
  );
  const hasActions = () => props.kind === "confirm" || props.kind === "secret" || props.kind === "form" || (props as TaskDialog | HeldDialog).actions !== undefined;
  const Actions = () => (
    <Switch fallback={(props as TaskDialog | HeldDialog).actions}>
      <Match when={props.kind === "confirm" && props}>
        {(p) => (
          <>
            <Button variant={p().tone} type="submit" form={formId} pending={isPending()} data-dialog-primary="">
              {p().confirmLabel}
            </Button>
            <Button variant="plain" disabled={isPending()} onClick={ask} data-dialog-cancel="">
              {say("Cancel")}
            </Button>
          </>
        )}
      </Match>
      <Match when={props.kind === "secret"}>
        <Button variant="primary" disabled={!isCopied()} onClick={ask}>
          {say("Done")}
        </Button>
      </Match>
      <Match when={props.kind === "form" && props}>
        {(p) => (
          <>
            <Button variant="primary" type="submit" form={formId} pending={isPending()} data-dialog-primary="">
              {p().submitLabel}
            </Button>
            <Button variant="plain" disabled={isPending()} onClick={ask}>
              {say("Cancel")}
            </Button>
          </>
        )}
      </Match>
    </Switch>
  );
  const views = () => (props.kind === undefined || props.kind === "task" ? props.views : undefined);
  const description = () => (props.kind === "secret" ? props.note : props.description);
  const width = (): DialogWidth => ("width" in props && props.width) || "measure";

  return (
    <dialog
      ref={dialog}
      class="interspan interspan-dialog"
      tabIndex={-1}
      data-width={width()}
      aria-labelledby={id}
      aria-describedby={props.kind === "secret" || props.kind === "confirm" ? `${id}-note` : undefined}
      aria-busy={isPending() || undefined}
      onClose={(e) => {
        if (e.target !== dialog || dialog.open || !dialog.isConnected) return;
        if (!props.open) {
          // The page closed it by itself: it hears of it once, as it would from the cross.
          if (!isHeld() && !hasAsked) props.onClose?.();
          return;
        }
        // Browsers let a second Escape close a modal whatever the page asks. One that may not close opens again at once;
        // for any other the page is asked, and it opens again if the page keeps it.
        if (isLocked() || isPending()) {
          dialog.showModal();
          dialog.querySelector<HTMLElement>("[data-dialog-copy]")?.focus();
          return;
        }
        if (!isAsking) {
          hasAsked = true;
          props.onClose?.();
        }
        reopen(dialog, () => props.open);
      }}
      // Escape: not while a step runs, and never on a held card or a secret not copied yet.
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        if (!isPending() && !isLocked()) ask();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && (isPending() || isLocked())) e.preventDefault();
      }}
      // A press that closed a list open over the card has done its work.
      onPointerDown={(e) => (isPressOnVeil = e.target === e.currentTarget && !isSpent(e))}
      onClick={(e) => {
        if (isPressOnVeil && e.target === e.currentTarget && !isLocked() && !isPending() && writtenIn(dialog) === opened) ask();
        isPressOnVeil = false;
      }}
    >
      <div class="interspan-dialog-body">
        <div class="interspan-dialog-head">
          <Text as="h2" size="heading" id={id}>
            {props.title}
          </Text>
          <Show when={!isHeld() && kind() !== "secret"}>
            <button class="interspan-dialog-close" type="button" aria-label={props.closeLabel ?? say("Close")} disabled={isPending()} onClick={ask} />
          </Show>
        </div>
        <Show when={description()}>
          <p class="interspan-dialog-description" id={props.kind === "secret" ? `${id}-note` : undefined}>{description()}</p>
        </Show>
        <Show
          when={views()}
          fallback={
            <ScrollArea axis="y" label={props.title}>
              <div class="interspan-dialog-content">
                <Body />
              </div>
            </ScrollArea>
          }
        >
          {(v) => <Tabs {...v()} variant="line" scroll />}
        </Show>
        <Show when={hasActions() || error()}>
          <div class="interspan-dialog-foot">
            <Show when={error()}>
              <p class="interspan-dialog-error" role="alert">
                {error()}
              </p>
            </Show>
            <Show when={hasActions()}>
              {/* A form's buttons take its fields' size; a confirm or a secret has no fields, so its buttons stay small. */}
              <div class={props.kind === "form" ? "interspan-dialog-actions interspan-sized" : "interspan-dialog-actions"} data-size={props.kind === "form" ? "large" : undefined} data-size-default={flag(props.kind === "form")}>
                <Actions />
              </div>
            </Show>
          </div>
        </Show>
      </div>
    </dialog>
  );
}
