import { createUniqueId, Show } from "solid-js";
import { Avatar } from "./avatar";
import type { AvatarDecoration, DecorationArt } from "./decoration-art";
import { Keyed } from "./keyed";
import { PixelsOpen } from "./pixel-canvas";
import { ProfileBanner } from "./profile-banner";
import { say } from "./words";

/** One decoration to pick. */
export type DecorationChoice = AvatarDecoration & {
  /** What it is called. */
  name: string;
  /** Not earned yet, it stands after the others, in gray, and cannot be picked. */
  earned: boolean;
  /** What it is for, or what it takes to earn it. */
  description?: string;
};

/**
 * What someone wears on their face, picked on the face itself, over the banner it brings to their profile. One moves for a
 * moment as it is picked, and while it is pointed at. None is always first. The ones not earned yet stand in a group of
 * their own under those to pick, in gray, with what each takes. Arrow keys move the choice, as browsers do.
 */
export function DecorationPicker(props: {
  /** What it is, in a few words. */
  label: string;
  /** The label is read out but not shown, where a tab or a title over the choices already says it. */
  hideLabel?: boolean;
  /** What is picked: the decoration on the face, the banner behind it, or both as one when left out. Use one picker for each to let people mix them. */
  part?: "face" | "banner";
  /** What they wear on the other part, shown on every tile, so each choice is seen with what it joins. */
  other?: AvatarDecoration;
  /** Whose face it is. */
  name: string;
  /** Their picture. */
  src?: string;
  /** A round face, as the app shows it elsewhere. */
  round?: boolean;
  /** What can be earned, in order. */
  items: DecorationChoice[];
  /** The one worn. null is none. undefined picks no tile: what they wear is none of these. */
  value: DecorationArt | null | undefined;
  /** Runs with the one picked. */
  onChange: (value: DecorationArt | null) => void;
}) {
  const id = createUniqueId();
  let group!: HTMLFieldSetElement;
  const toEarn = () => props.items.filter((item) => !item.earned);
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
          group.querySelectorAll("input").forEach((input) => (input.checked = props.value !== undefined && input.value === (props.value ?? "")));
        }}
      />
      <PixelsOpen.Provider value={() => option.item !== undefined && props.value === option.item.art}>
        <Show when={props.part === "face" ? props.other : option.item}>{(item) => <ProfileBanner decoration={item()} />}</Show>
        <Avatar name={props.name} src={props.src} round={props.round} size="profile" decoration={props.part === "banner" ? props.other : option.item} />
      </PixelsOpen.Provider>
      <span class="interspan-decoration-name">{option.item ? option.item.name : say("None")}</span>
      <Show when={option.item?.description}>
        <span class="interspan-decoration-description">{option.item?.description}</span>
      </Show>
    </label>
  );
  return (
    <fieldset ref={group} class="interspan-decorations" data-part={props.part} role="radiogroup">
      <legend class={props.hideLabel ? "interspan-visually-hidden" : undefined}>{props.label}</legend>
      <Option />
      <Keyed each={props.items.filter((item) => item.earned)} by={(item) => item.art}>{(item) => <Option item={item()} />}</Keyed>
      <Show when={toEarn().length > 0}>
        <fieldset class="interspan-decorations">
          <legend>{say("To earn")}</legend>
          <Keyed each={toEarn()} by={(item) => item.art}>{(item) => <Option item={item()} />}</Keyed>
        </fieldset>
      </Show>
    </fieldset>
  );
}
