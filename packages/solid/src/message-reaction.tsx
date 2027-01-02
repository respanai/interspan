import { createEffect, onCleanup, type JSX } from "solid-js";
import { onLongPress } from "./long-press";
import { say } from "./words";

export type MessageReactionProps = {
  /** The emoji itself. */
  emoji: string;
  /** An image or SVG in place of the emoji for a custom reaction. */
  icon?: JSX.Element;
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
  const who = () => props.users.join(", ");
  let button!: HTMLButtonElement;
  createEffect(() => {
    if (props.onShowPeople) onCleanup(onLongPress(button, () => props.onShowPeople?.()));
  });
  return (
    <button
      ref={button}
      type="button"
      class="interspan-message-reaction"
      aria-label={`${props.name}, ${props.users.length}, ${who()}`}
      aria-pressed={props.pressed}
      title={props.disabled ? who() : `${who()}. ${props.pressed ? say("Remove your reaction") : say("Add your reaction")}`}
      disabled={props.disabled && !props.onShowPeople}
      aria-haspopup={props.disabled && props.onShowPeople ? "dialog" : undefined}
      onClick={() => (props.disabled ? props.onShowPeople?.() : props.onChange(!props.pressed))}
      onContextMenu={(e) => {
        if (!props.onShowPeople) return;
        e.preventDefault();
        e.stopPropagation();
        props.onShowPeople();
      }}
    >
      <span class="interspan-message-reaction-face" aria-hidden="true">
        <span>{props.icon ?? props.emoji}</span>
        {props.users.length}
        {props.pressed && (
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
            <path d="m3 6 2.5 2.5 5-5" />
          </svg>
        )}
      </span>
    </button>
  );
}
