"use client";
import { useId } from "react";
import { Avatar } from "./avatar";
import type { AvatarDecoration, DecorationArt } from "./decoration-art";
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
  const group = useId();
  const toEarn = props.items.filter((item) => !item.earned);
  const option = (item: DecorationChoice | null) => {
    const banner = props.part === "face" ? props.other : item;
    return <label key={item?.art ?? ""} className="interspan-decoration-option">
      <input
        type="radio"
        name={group}
        value={item?.art ?? ""}
        checked={props.value === (item?.art ?? null)}
        disabled={item !== null && !item.earned}
        onChange={() => props.onChange(item?.art ?? null)}
      />
      <PixelsOpen.Provider value={item !== null && props.value === item.art}>
        {banner ? <ProfileBanner decoration={banner} /> : null}
        <Avatar name={props.name} src={props.src} round={props.round} size="profile" decoration={props.part === "banner" ? props.other : item ?? undefined} />
      </PixelsOpen.Provider>
      <span className="interspan-decoration-name">{item ? item.name : say("None")}</span>
      {item?.description ? <span className="interspan-decoration-description">{item.description}</span> : null}
    </label>;
  };
  return (
    <fieldset className="interspan-decorations" data-part={props.part} role="radiogroup">
      <legend className={props.hideLabel ? "interspan-visually-hidden" : undefined}>{props.label}</legend>
      {option(null)}
      {props.items.filter((item) => item.earned).map(option)}
      {toEarn.length > 0 ? (
        <fieldset className="interspan-decorations">
          <legend>{say("To earn")}</legend>
          {toEarn.map(option)}
        </fieldset>
      ) : null}
    </fieldset>
  );
}
