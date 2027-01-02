"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { onLongPress } from "./long-press";
import { say } from "./words";

export type MessageReactionProps = {
  /** The emoji itself. */
  emoji: string;
  /** An image or SVG in place of the emoji for a custom reaction. */
  icon?: ReactNode;
  /** Spoken name of the emoji. */
  name: string;
  /** Display names of everyone who reacted, including the current person. */
  users: readonly string[];
  /** Whether the current person reacted. */
  pressed: boolean;
  disabled?: boolean;
  /** Runs with whether you reacted. */
  onChange: (pressed: boolean) => void;
  /** Opens who reacted, such as an Inspector with a view for each emoji. It runs when a finger rests on the reaction, on a right click and
   * on the menu key. With `disabled` a press runs it too, as there is nothing else to do. */
  onShowPeople?: () => void;
};

/** Toggle your own reaction. The count includes everyone who reacted. */
export function MessageReaction(props: MessageReactionProps) {
  const who = props.users.join(", ");
  const { onShowPeople } = props;
  const button = useRef<HTMLButtonElement>(null);
  const show = useRef(onShowPeople);
  useEffect(() => {
    show.current = onShowPeople;
  });
  const isShown = !!onShowPeople;
  useEffect(() => {
    if (isShown && button.current) return onLongPress(button.current, () => show.current?.());
  }, [isShown]);
  return (
    <button
      ref={button}
      type="button"
      className="interspan-message-reaction"
      aria-label={`${props.name}, ${props.users.length}, ${who}`}
      aria-pressed={props.pressed}
      title={props.disabled ? who : `${who}. ${props.pressed ? say("Remove your reaction") : say("Add your reaction")}`}
      disabled={props.disabled && !onShowPeople}
      aria-haspopup={props.disabled && onShowPeople ? "dialog" : undefined}
      onClick={() => (props.disabled ? onShowPeople?.() : props.onChange(!props.pressed))}
      onContextMenu={onShowPeople ? (e) => {
        e.preventDefault();
        e.stopPropagation();
        onShowPeople();
      } : undefined}
    >
      <span className="interspan-message-reaction-face" aria-hidden="true">
        <span>{props.icon ?? props.emoji}</span>
        {props.users.length}
        {props.pressed && (
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 6 2.5 2.5 5-5" />
          </svg>
        )}
      </span>
    </button>
  );
}
