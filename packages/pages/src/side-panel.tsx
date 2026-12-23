"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "./button";
import { flag } from "./flag";
import { useFocusStop } from "./focus-stop";
import { useScrollState } from "./scroll-state";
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
  actions?: ReactNode;
  /** Held under what scrolls: a PromptBox. */
  foot?: ReactNode;
  /** Keeps the newest words in view while the reader is at the end. */
  follow?: boolean;
  /** How wide the reader made it, in pixels, as `onResize` gave it. */
  width?: number;
  /** Runs with a new width, or none to give it its own back. Its edge can then be dragged, or moved with the arrow keys. */
  onResize?: (width: number | undefined) => void;
  children: ReactNode;
};

const LATEST = (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M8 2v11M3.5 8.5 8 13l4.5-4.5" />
  </svg>
);

/**
 * A panel at the window's end that stays from page to page, such as an assistant. Give it to a Page as `panel`. On a
 * desktop the page makes room and both are in use; on a tablet it lies over the page's end, on a phone over all of it.
 * Its title and its foot hold still, and what it holds scrolls between them.
 */
export function SidePanel(props: SidePanelProps) {
  const { open, follow, onResize } = props;
  const id = useId();
  const panel = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const edge = useRef<HTMLDivElement>(null);
  const isFirst = useRef(true);
  // Made the first time it opens, then kept.
  const [isMade, setIsMade] = useState(open);
  if (open && !isMade) setIsMade(true);
  const [isAway, setIsAway] = useState(false);
  const toEnd = useRef<() => void>(undefined);
  const width = panelWidth(props.width);
  useFocusStop(scroller, "scroll");
  useScrollState(scroller);
  useLayoutEffect(() => {
    if (panel.current) tellPage(panel.current, width);
  }, [width]);
  const isSized = onResize !== undefined;
  useEffect(() => {
    if (isSized && edge.current && panel.current) return tellPanelWidth(edge.current, panel.current);
  }, [isSized]);
  useLayoutEffect(() => {
    const isNew = !isFirst.current;
    isFirst.current = false;
    if (open && panel.current) return standPanel(panel.current, isNew);
  }, [open]);
  useEffect(() => {
    if (!follow || !isMade || !scroller.current || !content.current) return;
    const following = followEnd(scroller.current, content.current, foot.current, setIsAway);
    toEnd.current = following.toEnd;
    return following.stop;
  }, [follow, isMade]);
  return (
    <dialog
      ref={panel}
      className="interspan-side-panel"
      data-open={flag(open)}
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
        if (isBesidePanel(e.nativeEvent, e.currentTarget)) props.onClose();
      }}
    >
      {onResize ? (
        <div
          ref={edge}
          className="interspan-side-panel-edge"
          role="separator"
          aria-orientation="vertical"
          aria-label={say("Width of {name}", { name: props.title })}
          aria-valuemin={PANEL_LEAST}
          aria-valuemax={PANEL_MOST}
          tabIndex={0}
          onPointerDown={(e) => panel.current && dragPanel(e.nativeEvent, e.currentTarget, panel.current, onResize)}
          onKeyDown={(e) => panel.current && keyPanel(e.nativeEvent, panel.current, onResize)}
        />
      ) : null}
      <header className="interspan-side-panel-head">
        <Text as="h2" size="heading" id={id}>
          {props.title}
        </Text>
        <div className="interspan-side-panel-actions">
          {props.actions}
          <Button variant="plain" label={say("Close")} icon={<span className="interspan-side-panel-cross" />} onClick={() => props.onClose()} />
        </div>
      </header>
      <div className="interspan-scroll-frame interspan-side-panel-frame">
        <div ref={scroller} className="interspan-scroll" data-axis="y" role="region" aria-label={props.title}>
          <div ref={content} className="interspan-side-panel-body">
            {isMade ? props.children : null}
          </div>
        </div>
        <ScrollThumb axis="y" />
        {isAway ? (
          <div className="interspan-side-panel-latest">
            <Button
              label={say("Jump to latest")}
              icon={LATEST}
              onClick={() => {
                toEnd.current?.();
                if (panel.current) focusPanel(panel.current);
              }}
            />
          </div>
        ) : null}
      </div>
      {props.foot ? (
        <div ref={foot} className="interspan-side-panel-foot">
          {isMade ? props.foot : null}
        </div>
      ) : null}
    </dialog>
  );
}
