import { createOnPage } from "./on-page";
import { children, createEffect, createMemo, createSignal, createUniqueId, For, onCleanup, onMount, Show, type JSX } from "solid-js";
import { BeforeTitle, type Issue } from "./issue-key";
import { flag } from "./flag";
import type { StatusIconName } from "./status-icons";
import { Keyed } from "./keyed";
import { dragSheet } from "./long-press";
import { FOOT_LIST, hasRoomBeside, keepFocus, openSheet, startOver, stepSheet, watchRoomBeside } from "./sheet-beside";
import { Badge, StatusMark, type BadgeTone, type StatusTone } from "./badge";
import { holdPage } from "./hold";
import { ScrollArea } from "./scroll-area";
import { Tabs, type TabsProps } from "./tabs";
import { Text } from "./text";
import { say } from "./words";
import { reopen } from "./dialog-place";
import { isSpent } from "./press";

/** When an inspector fills the window it owns focus. Leave nested dialogs and body portals usable. */
function watchInspector(panel: HTMLElement) {
  const chat = panel.closest(".interspan-chat-workspace");
  const query = window.matchMedia(chat ? "(max-width: 1099px)" : "(max-width: 639px)");
  const blocked = new Set<HTMLElement>();
  const cycle = (event: KeyboardEvent) => {
    if (event.key !== "Tab" || event.defaultPrevented || !(event.target instanceof Element) || event.target.closest("dialog[open], .interspan-inspector") !== panel) return;
    const targets = Array.from(panel.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex], summary, iframe"))
      .filter((node) => node.tabIndex >= 0 && !node.matches(":disabled") && node.getClientRects().length && !node.closest("[inert]"));
    const first = targets[0], last = targets.at(-1);
    if (first && last && event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };
  const release = () => {
    panel.removeEventListener("keydown", cycle);
    panel.removeAttribute("role");
    panel.removeAttribute("aria-modal");
    blocked.forEach((node) => { node.inert = false; });
    blocked.clear();
  };
  const update = () => {
    release();
    if (!query.matches || !panel.closest(".interspan-app-frame-side, .interspan-dock-panel")) return;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.addEventListener("keydown", cycle);
    // Over the whole window it holds back the page; inside a frame of its own (a preview, a card) only that frame.
    const box = panel.getBoundingClientRect();
    const isWholeWindow = box.width >= window.innerWidth - 1 && box.bottom >= window.innerHeight - 1;
    const edge = isWholeWindow ? ".interspan-page" : ".interspan-page, .interspan-app-frame, .interspan-dock";
    for (let node = panel; node.parentElement && node !== document.body && !node.matches(edge); node = node.parentElement) {
      for (const sibling of Array.from(node.parentElement.children)) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert && !sibling.matches("dialog, script, style")) {
          sibling.inert = true;
          blocked.add(sibling);
        }
      }
    }
    // Opened by a press or a key, it takes focus. Already open when the page loads, it does not.
    if (navigator.userActivation?.hasBeenActive !== false && !panel.contains(document.activeElement)) panel.querySelector<HTMLButtonElement>(".interspan-inspector-close")?.focus({ preventScroll: true });
  };
  // Let the workspace remember the opener before it becomes inert.
  let mounted = true;
  queueMicrotask(() => { if (mounted) update(); });
  query.addEventListener("change", update);
  return () => {
    mounted = false;
    query.removeEventListener("change", update);
    release();
  };
}

/** The selected thing's state, once, beside the line under the title. A word or two. */
export type InspectorStatus = { label: string; tone: BadgeTone; /** How it stands, drawn before the words. */ mark?: StatusIconName };

type Shared = {
  /** The selected thing's name. Left empty only while it loads. */
  title: string;
  /** The issue it is about, before the title: how urgent it is and its key. */
  issue?: Issue;
  /** How it stands, as a mark alone before the title, where its words stand elsewhere in the panel: the head keeps its height when it changes. */
  mark?: { mark: StatusIconName; tone: StatusTone; label: string };
  /** One line under the title: when, where, who, an id to copy. Never a sentence. */
  description?: JSX.Element;
  /** @deprecated Use `description`. */
  meta?: string;
  /** Its state, or the few that hold at once. */
  status?: InspectorStatus | InspectorStatus[];
  /** The thing before and after it in the list it came from. With one of them given, both steps show, and the one at an end is held. */
  onPrevious?: () => void;
  /** Goes to the next one. */
  onNext?: () => void;
  /** Its details are on their way. What it holds goes faint and keeps its place; with nothing yet, the body is blank. */
  loading?: boolean;
  /** Icon buttons for the whole thing, beside the cross: resolve it, go to where it began. Two or three `Button`s with a `label`.
   * With them the title keeps to one line. */
  tools?: JSX.Element;
  /** It was opened from a list in the same panel: a chevron before the title goes back there. */
  onBack?: () => void;
  /** What can be done with it, the main one first. They stay in view under the sections. */
  actions?: JSX.Element;
  /** InspectorSection, one per kind of detail. */
  children?: JSX.Element;
};

/** Beside the work: in a `Dock`, or standing open in a column of the page. */
type Beside = Shared & {
  views?: never;
  open?: never;
  beside?: never;
  /** Docked, it closes: the cross and Escape call this. Left out, it stands open in a column of the page, with no cross. */
  onClose?: () => void;
};

/** One panel for several views of the work beside it: their names stand in the head as tabs, in the title's place, and the open
 * one fills the panel. Each view holds its own facts and scrolls under the names. */
type Viewed = {
  /** What the panel is, read out in place of a shown title. */
  title: string;
  /** The views, as tabs in the head. A view's content is InspectorSections, or one thing that fills the panel's height. */
  views: TabsProps extends infer T ? (T extends unknown ? Omit<T, "variant" | "scroll"> : never) : never;
  /** The cross and Escape call this. */
  onClose: () => void;
  open?: never;
  beside?: never;
  children?: never;
};

/** A sheet from the side, over the page. */
type Over = (
  | (Shared & { views?: never })
  | ({ [K in keyof Omit<Shared, "title">]?: never } & Pick<Viewed, "title" | "views">)
) & {
  /** Given, the inspector is a sheet over the page, and this says whether it is open. */
  open: boolean;
  /** Asks to close, for the page to set `open` to false: on the cross, Escape, or a press on the page behind. A page that
   * leaves `open` as it is keeps the sheet as it is. */
  onClose: () => void;
  /** Read through a list: from 1100 the page beside the sheet stays in use, with no veil, so a press on another row shows
   * that row. A press on the page then doesn't close it. Under 1100 it lies over the page as it does without. */
  beside?: boolean;
  /** For a few facts: on a phone it comes up from the window's foot, as tall as what it holds, and a finger drags it away. */
  foot?: boolean;
};

export type InspectorProps = Beside | Viewed | Over;

/** The head, the sections in their own scroll, and the actions under them. */
function Parts(props: Shared & { id: string; onClose?: () => void }) {
  const description = () => props.description ?? props.meta;
  const states = () => (props.status ? [props.status].flat() : []);
  const hasSteps = () => props.onPrevious !== undefined || props.onNext !== undefined;
  const step = (e: MouseEvent & { currentTarget: HTMLElement }, go?: () => void) => {
    const inspector = e.currentTarget.closest(".interspan-inspector");
    startOver(inspector);
    go?.();
    keepFocus(inspector?.closest("dialog") ?? null);
  };
  return (
    <>
      <header class="interspan-inspector-head" data-back={flag(Boolean(props.onBack))} data-tools={flag(Boolean(props.tools))}>
        <Show when={props.onBack}>
          <button class="interspan-inspector-control" data-mark="back" type="button" aria-label={say("Back")} onClick={() => props.onBack?.()} />
        </Show>
        <Text as="h2" size="heading" id={props.id}>
          <Show when={props.tools} fallback={<><BeforeTitle issue={props.issue} /><Show when={props.mark}>{(mark) => <><StatusMark {...mark()} />{" "}</>}</Show>{props.title}</>}>
            <span title={props.title}><BeforeTitle issue={props.issue} /><Show when={props.mark}>{(mark) => <><StatusMark {...mark()} />{" "}</>}</Show>{props.title}</span>
          </Show>
        </Text>
        <Show when={props.tools || hasSteps() || props.onClose}>
          <div class="interspan-inspector-controls">
            <Show when={props.tools}>
              <div class="interspan-inspector-tools">{props.tools}</div>
            </Show>
            <Show when={hasSteps()}>
              <button class="interspan-inspector-control" data-mark="previous" type="button" aria-label={say("Previous")} disabled={!props.onPrevious} onClick={(e) => step(e, props.onPrevious)} />
              <button class="interspan-inspector-control" data-mark="next" type="button" aria-label={say("Next")} disabled={!props.onNext} onClick={(e) => step(e, props.onNext)} />
            </Show>
            <Show when={props.onClose}>
              <button class="interspan-inspector-control interspan-inspector-close" data-mark="close" type="button" aria-label={say("Close")} onClick={() => props.onClose?.()} />
            </Show>
          </div>
        </Show>
        <Show when={states().length || description()}>
          <div class="interspan-inspector-meta">
            <For each={states()}>{(state) => <Badge tone={state.tone} mark={state.mark}>{state.label}</Badge>}</For>
            <Show when={description()}>
              <span>{description()}</span>
            </Show>
          </div>
        </Show>
      </header>
      <ScrollArea axis="y" label={props.title ? say("{title}, details", { title: props.title }) : say("Details")}>
        <div class="interspan-inspector-body" aria-busy={props.loading || undefined} inert={props.loading || undefined}>
          {props.children}
        </div>
      </ScrollArea>
      <Show when={props.actions}>
        <div class="interspan-inspector-actions">{props.actions}</div>
      </Show>
    </>
  );
}

/** The names in the head, with the cross at their end, over the open view. */
function Views(props: Pick<Viewed, "title" | "views" | "onClose"> & { id: string }) {
  return (
    <>
      <header class="interspan-inspector-head">
        <h2 class="interspan-visually-hidden" id={props.id}>
          {props.title}
        </h2>
        <div class="interspan-inspector-controls">
          <button class="interspan-inspector-control interspan-inspector-close" data-mark="close" type="button" aria-label={say("Close")} onClick={() => props.onClose()} />
        </div>
      </header>
      <Tabs {...props.views} variant="line" scroll />
    </>
  );
}

function BesideInspector(props: Beside | Viewed) {
  const id = createUniqueId();
  let panel!: HTMLElement;
  createEffect(() => {
    if (props.onClose) onCleanup(watchInspector(panel));
  });
  return (
    <aside
      ref={panel}
      class="interspan-inspector"
      data-standing={props.onClose ? undefined : ""}
      data-views={props.views ? "" : undefined}
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented || !(e.target instanceof Element)) return;
        // A nested dialog owns Escape until it closes, including previews mounted in a portal.
        if (e.target.closest("dialog[open], .interspan-inspector") === e.currentTarget) props.onClose?.();
      }}
    >
      <Show when={props.views} fallback={<Parts {...(props as Beside)} id={id} />}>
        <Views {...(props as Viewed)} id={id} />
      </Show>
    </aside>
  );
}

function OverInspector(props: Over) {
  const id = createUniqueId();
  let sheet!: HTMLDialogElement;
  let isPressOnPage = false;
  // The page lets go of the thing as it closes. The sheet keeps what it held until it has left.
  const hold = <T,>(read: () => T) => createMemo<T>((last) => (props.open ? read() : (last as T)));
  const nodes = (read: () => JSX.Element) => hold(children(read));
  const title = hold(() => props.title);
  const issue = hold(() => props.issue);
  const mark = hold(() => props.mark);
  const description = nodes(() => props.description ?? props.meta);
  const status = hold(() => props.status);
  const onPrevious = hold(() => props.onPrevious);
  const onNext = hold(() => props.onNext);
  const loading = hold(() => props.loading);
  const actions = nodes(() => props.actions);
  const tools = nodes(() => props.tools);
  const onBack = hold(() => props.onBack);
  const body = nodes(() => props.children);
  const views = hold(() => props.views);
  let isAsking = false;
  const ask = () => {
    if (!sheet.open) return;
    isAsking = true;
    requestAnimationFrame(() => (isAsking = false));
    props.onClose();
  };
  // Taken off the page while open: closing first gives focus back to what opened it.
  onCleanup(() => sheet?.open && sheet.close());
  const [hasRoom, setHasRoom] = createSignal(false);
  onMount(() => {
    const read = () => setHasRoom(hasRoomBeside());
    read();
    onCleanup(watchRoomBeside(read));
  });
  const isBeside = createMemo(() => props.beside === true && hasRoom());
  // Read once here, so going from one thing to the next leaves an open sheet as it is.
  const isOpen = createMemo(() => props.open);
  const isHeld = createMemo(() => isOpen() && !isBeside());
  holdPage(isHeld);
  const isOnPage = createOnPage(() => sheet);
  createEffect(() => {
    if (isOpen() && isOnPage()) {
      const undo = openSheet(sheet, isBeside(), ask);
      if (undo) onCleanup(undo);
    }
    if (!isOpen() && sheet.open) sheet.close();
  });
  onMount(() => {
    if (props.foot) onCleanup(dragSheet(sheet, FOOT_LIST, ask));
  });
  return (
    <dialog
      ref={sheet}
      class="interspan-inspector-sheet"
      data-beside={flag(isBeside())}
      data-foot={flag(props.foot)}
      tabIndex={-1}
      aria-labelledby={id}
      onClose={(e) => {
        if (e.target !== sheet || sheet.open || !sheet.isConnected || !props.open) return;
        // A browser can close a modal on Escape without asking. The page is asked, and the sheet opens again if it is kept.
        if (!isAsking) props.onClose();
        reopen(sheet, () => props.open);
      }}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        ask();
      }}
      onPointerDown={(e) => (isPressOnPage = e.target === e.currentTarget && !isSpent(e))}
      onClick={(e) => {
        if (isPressOnPage && e.target === e.currentTarget) ask();
        isPressOnPage = false;
      }}
      onKeyDown={(e) => stepSheet(e, e.currentTarget, props.onPrevious, props.onNext)}
    >
      <div class="interspan-inspector" data-views={flag(views() !== undefined)}>
        <Show when={views()} fallback={<Parts
          id={id}
          title={title() ?? ""}
          issue={issue()}
          mark={mark()}
          description={description()}
          status={status()}
          onPrevious={onPrevious()}
          onNext={onNext()}
          loading={loading()}
          actions={actions()}
          tools={tools()}
          onBack={onBack()}
          onClose={ask}
        >
          {body()}
        </Parts>}>
          {(shown) => <Views title={title() ?? ""} views={shown()} id={id} onClose={ask} />}
        </Show>
      </div>
    </dialog>
  );
}

/**
 * One selected thing, in detail: in a panel docked beside the work (`Dock`), standing open in a column of the page, or,
 * with `open`, on a sheet from the side over the page. Three levels and no more: the title, a section's name, the content.
 * The title, its line and the actions stay put; the sections scroll between them in their own box.
 * Sections part by a hairline and equal space, so no section sets its own gaps. Escape closes it while focus is inside.
 * On a sheet, Up and Down go to the thing before and after.
 * With `views` it is one panel for several things about the work, such as a chat's details and its threads, a tab for each. On a
 * sheet they are lists of one kind, such as who reacted with each emoji.
 */
export function Inspector(props: InspectorProps) {
  return (
    <Show when={props.open !== undefined} fallback={<BesideInspector {...(props as Beside)} />}>
      <OverInspector {...(props as Over)} />
    </Show>
  );
}

/** One kind of detail in an Inspector: its name, then the content. `name` is left out when it is the only one: the title names it. */
export function InspectorSection(props: {
  /** The words over it. */
  name?: string;
  children: JSX.Element;
}) {
  return (
    <section class="interspan-inspector-section">
      {props.name ? <h3 class="interspan-inspector-section-name">{props.name}</h3> : null}
      {props.children}
    </section>
  );
}

export type Property = {
  name: string;
  /** Words, a number with its unit, a link or a badge. Never a sentence. */
  value: JSX.Element;
  /** What the value was, for a change about to be made: it stands soft before the value, with an arrow. */
  before?: JSX.Element;
  /** What the value means, in color: warning (late, at risk), success, error. secondary for a value that matters less. */
  tone?: "secondary" | "success" | "warning" | "error";
  /** The row that the others add up to or lead to: a total, or the one chosen. Its name and value are set strong. At most one. */
  strong?: boolean;
};

/** Named facts, one per row: names in one column, values in the next, so every value starts at one edge. */
export function Properties(props: {
  /** What it holds, in order. */
  items: Property[];
}) {
  return (
    <dl class="interspan-properties">
      <Keyed each={props.items} by={(item) => item.name}>
        {(item) => (
          <div data-strong={item().strong ? "" : undefined}>
            <dt>{item().name}</dt>
            <dd data-tone={item().tone}>
              <Show when={item().before !== undefined}>
                <span class="interspan-property-before">{item().before}</span>
                <span class="interspan-property-arrow" role="img" aria-label="to">
                  {" → "}
                </span>
              </Show>
              {item().value}
            </dd>
          </div>
        )}
      </Keyed>
    </dl>
  );
}
