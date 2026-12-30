import { createUniqueId, Show } from "solid-js";
import { Avatar } from "./avatar";
import type { AvatarDecoration, DecorationArt } from "./decoration-art";
import { Keyed } from "./keyed";
import { say } from "./words";

/** One decoration to pick. */
export type DecorationChoice = AvatarDecoration & {
  /** What it is called. */
  name: string;
  /** Not earned yet, it shows in gray and cannot be picked. */
  earned: boolean;
  /** What it is for, or what it takes to earn it. */
  description?: string;
};

/**
 * What someone wears on their face, picked on the face itself. The ones not earned yet are there in gray, with what each
 * takes. None is always first. Arrow keys move the choice, as browsers do.
 */
export function DecorationPicker(props: {
  /** What it is, in a few words. */
  label: string;
  /** Whose face it is. */
  name: string;
  /** Their picture. */
  src?: string;
  /** A round face, as the app shows it elsewhere. */
  round?: boolean;
  /** What can be earned, in order. */
  items: DecorationChoice[];
  /** The one worn. null is none. */
  value: DecorationArt | null;
  /** Runs with the one picked. */
  onChange: (value: DecorationArt | null) => void;
}) {
  const id = createUniqueId();
  let group!: HTMLFieldSetElement;
  const Option = (option: { item?: DecorationChoice }) => (
    <label class="interspan-decoration-option">
      <input
        type="radio"
        name={id}
        value={option.item?.art ?? ""}
        checked={props.value === (option.item?.art ?? null)}
        disabled={option.item?.earned === false}
        onChange={() => {
          props.onChange(option.item?.art ?? null);
          // The page may not take a change: the choice shown is the one it holds.
          group.querySelectorAll("input").forEach((input) => (input.checked = input.value === (props.value ?? "")));
        }}
      />
      <Avatar name={props.name} src={props.src} round={props.round} size="large" decoration={option.item} />
      <span class="interspan-decoration-name">{option.item ? option.item.name : say("None")}</span>
      <Show when={option.item?.description}>
        <span class="interspan-decoration-description">{option.item?.description}</span>
      </Show>
    </label>
  );
  return (
    <fieldset ref={group} class="interspan-decorations" role="radiogroup">
      <legend>{props.label}</legend>
      <Option />
      <Keyed each={props.items} by={(item) => item.art}>{(item) => <Option item={item()} />}</Keyed>
    </fieldset>
  );
}
