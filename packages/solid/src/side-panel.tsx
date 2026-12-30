import { children, createEffect, createMemo, createSignal, createUniqueId, on, onCleanup, onMount, Show, type JSX } from "solid-js";
import { Button } from "./button";
import { flag } from "./flag";
import { focusStop } from "./focus-stop";
import { scrollState } from "./scroll-state";
import { ScrollThumb } from "./scroll-thumb";
import { dragPanel, focusPanel, followEnd, isBesidePanel, keyPanel, PANEL_LEAST, PANEL_MOST, panelWidth, standPanel, tellPage, tellPanelWidth } from "./side-panel-place";
import { Text } from "./text";
import { say } from "./words";

export type SidePanelProps = {
  /** Whether it shows. Closed, what it holds stays alive, so an answer goes on being written. */
  open: boolean;
  /** Asks to close, for the app to set `open` to false: on the cross, Escape, or a press on a dialog it stands over. */
  onClose: () => void;
  /** What it holds: "Assistant", or the conversation's name. */
  title: string;
  /** Before the cross: icon Buttons and Menus, such as a new conversation, the recent ones, the model. */
  actions?: JSX.Element;
  /** Held under what scrolls: a PromptBox. */
  foot?: JSX.Element;
  /** Keeps the newest words in view while the reader is at the end. */
  follow?: boolean;
  /** How wide the reader made it, in pixels, as `onResize` gave it. */
  width?: number;
  /** Runs with a new width, or none to give it its own back. Its edge can then be dragged, or moved with the arrow keys. */
  onResize?: (width: number | undefined) => void;
  children: JSX.Element;
};

const Latest = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="M8 2v11M3.5 8.5 8 13l4.5-4.5" />
  </svg>
);

/**
 * A panel at the window's end that stays from page to page, such as an assistant. Give it to a Page as `panel`. On a
 * desktop the page makes room and both are in use; on a tablet it lies over the page's end, on a phone over all of it.
 * Its title and its foot hold still, and what it holds scrolls between them.
 */
export function SidePanel(props: SidePanelProps) {
  const id = createUniqueId();
  let panel!: HTMLDialogElement;
  let scroller!: HTMLDivElement;
  let content!: HTMLDivElement;
  let footer: HTMLDivElement | undefined;
  let isFirst = true;
  // Made the first time it opens, then kept.
  const isMade = createMemo<boolean>((was) => was || props.open, false);
  // Read once: each read of a part draws it again.
  const foot = children(() => (isMade() ? props.foot : undefined));
  const [isAway, setIsAway] = createSignal(false);
  let toEnd: (() => void) | undefined;
  focusStop(() => scroller, "scroll");
  scrollState(() => scroller);
  createEffect(() => tellPage(panel, panelWidth(props.width)));
  createEffect(
    on(
      () => props.open,
      (open) => {
        const isNew = !isFirst;
        isFirst = false;
        if (open) onCleanup(standPanel(panel, isNew));
      },
    ),
  );
  createEffect(() => {
    if (!props.follow || !isMade()) return;
    const following = followEnd(scroller, content, footer ?? null, setIsAway);
    toEnd = following.toEnd;
    onCleanup(following.stop);
  });
  return (
    <dialog
      ref={panel}
      class="interspan-side-panel"
      data-open={flag(props.open)}
      tabIndex={-1}
      aria-labelledby={id}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        props.onClose();
      }}
      onKeyDown={(e) => {
        // Over a dialog or on a phone the browser asks by itself, through onCancel.
        if (e.key !== "Escape" || e.defaultPrevented || e.currentTarget.open || !(e.target instanceof Element)) return;
        if (e.target.closest("dialog") === e.currentTarget) props.onClose();
      }}
      onClick={(e) => {
        if (isBesidePanel(e, e.currentTarget)) props.onClose();
      }}
    >
      <Show when={props.onResize}>
        <div
          ref={(edge) => onMount(() => onCleanup(tellPanelWidth(edge, panel)))}
          class="interspan-side-panel-edge"
          role="separator"
          aria-orientation="vertical"
          aria-label={say("Width of {name}", { name: props.title })}
          aria-valuemin={PANEL_LEAST}
          aria-valuemax={PANEL_MOST}
          tabIndex={0}
          onPointerDown={(e) => dragPanel(e, e.currentTarget, panel, (width) => props.onResize?.(width))}
          onKeyDown={(e) => keyPanel(e, panel, (width) => props.onResize?.(width))}
        />
      </Show>
      <header class="interspan-side-panel-head">
        <Text as="h2" size="heading" id={id}>
          {props.title}
        </Text>
        <div class="interspan-side-panel-actions">
          {props.actions}
          <Button variant="plain" label={say("Close")} icon={<span class="interspan-side-panel-cross" />} onClick={() => props.onClose()} />
        </div>
      </header>
      <div class="interspan-scroll-frame interspan-side-panel-frame">
        <div ref={scroller} class="interspan-scroll" data-axis="y" role="region" aria-label={props.title}>
          <div ref={content} class="interspan-side-panel-body">
            <Show when={isMade()}>{props.children}</Show>
          </div>
        </div>
        <ScrollThumb axis="y" />
        <Show when={isAway()}>
          <div class="interspan-side-panel-latest">
            <Button
              label={say("Jump to latest")}
              icon={<Latest />}
              onClick={() => {
                toEnd?.();
                focusPanel(panel);
              }}
            />
          </div>
        </Show>
      </div>
      <Show when={foot()}>
        <div ref={footer} class="interspan-side-panel-foot">
          {foot()}
        </div>
      </Show>
    </dialog>
  );
}
