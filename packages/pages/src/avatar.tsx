"use client";
import type { ReactNode } from "react";
import { decorationPaths, type AvatarDecoration } from "./decoration-art";
import { initialOf, initialsOf } from "./initials";
import { CountryFlag } from "./country-flag";
import type { FlagCountry } from "./flag-art";
import { PixelCanvas } from "./pixel-canvas";
import { DECORATION_CELLS } from "./pixel-brush";
import { decorations } from "./pixel-decorations";
import { say } from "./words";

export type AvatarKind = "person" | "agent" | "system";
/** Whether a person is here: doing something now, gone quiet, or not here at all. */
export type Presence = "active" | "away" | "offline";
/** The word read out for each. */
const presenceWord = (presence: Presence) => say(presence === "active" ? "Active" : presence === "away" ? "Away" : "Offline");

// The load or error event can precede hydration. Check the mounted image too.
function syncPhoto(image: HTMLImageElement | null) {
  if (image) image.toggleAttribute("data-loaded", image.complete && image.naturalWidth > 0);
}

/** An identity mark for a person, an AI agent, or the system. Agents wear inverse ink so human and agent turns read apart at a glance. */
export function Avatar(props: {
  /** Whose it is. Its first letters stand in for a picture. */
  name: string;
  /** Optional profile image. Initials remain visible if the image cannot be loaded. */
  src?: string;
  /** A person, an agent or the system. */
  kind?: AvatarKind;
  /** icon in a column of icons, as large as they are and with one letter; small in a line of words, large beside a name, profile at the head of a person's page or card. "medium" is the old name of large, kept for now. */
  size?: "icon" | "small" | "large" | "profile" | "medium";
  /** A circle, for a face among round ones. Square otherwise. */
  round?: boolean;
  /** Something earned, hung over the picture's edge: what it is and its tier. It takes no room. At size profile it moves for five seconds, then under a pointer; smaller, only under a pointer. */
  decoration?: AvatarDecoration;
  /** Whether they are here now, as a dot on the picture's corner: active is green, away orange, offline a gray ring. */
  presence?: Presence;
  /** With the name: where they are, as a CountryFlag after it. `label` is the place, read out. */
  place?: { country: FlagCountry; label: string };
  /** The name stands beside it. */
  showName?: boolean;
  /** More on it, beside the name: a role, a handle. */
  description?: string;
  /** With the name: what follows it and is as much theirs, such as an Award or a Badge. One piece with the picture and the name, so a HoverCard or a link around them has no gaps. */
  marks?: ReactNode;
  /** @deprecated Use `description`. */
  detail?: string;
}) {
  const kind = props.kind ?? "person";
  const size = props.size === "medium" ? "large" : (props.size ?? "small");
  const description = props.description ?? props.detail;
  // With more under the name, what follows the name stays on its line.
  const isNamed = Boolean(props.marks && (description || size === "profile"));
  // The flag stays with the last word, so it is never alone on a line.
  const lastWord = props.name.lastIndexOf(" ") + 1;
  const name = props.place ? <>{props.name.slice(0, lastWord)}<span className="interspan-avatar-place">{props.name.slice(lastWord)}<CountryFlag {...props.place} /></span></> : props.name;
  const mark = (
    <span className="interspan-avatar-mark" aria-hidden="true">
      {props.size === "icon" ? initialOf(props.name) : initialsOf(props.name)}
      {props.src && (
        <img key={props.src} ref={syncPhoto} src={props.src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer"
          onLoad={e => syncPhoto(e.currentTarget)} onError={e => syncPhoto(e.currentTarget)} />
      )}
      {props.decoration && (size === "profile" ? (
        <PixelCanvas className="interspan-avatar-decoration" picture={decorations[props.decoration.art]} tier={props.decoration.tier} cells={DECORATION_CELLS} />
      ) : (
        <svg className="interspan-avatar-decoration interspan-pixels" data-art={props.decoration.art} data-tier={props.decoration.tier} viewBox="0 0 16 16" shapeRendering="crispEdges">
          {decorationPaths(props.decoration).map(({ shade, band, fill, d }) => <path key={d} fill={fill} data-shade={shade} data-band={band} d={d} />)}
        </svg>
      ))}
    </span>
  );
  return (
    <span className="interspan-avatar" data-kind={kind} data-size={size} data-round={props.round ? "" : undefined}>
      {props.presence ? <span className="interspan-avatar-seat">{mark}<span className="interspan-avatar-presence" data-presence={props.presence} /></span> : mark}
      {props.showName && (
        <span className="interspan-avatar-text">
          {isNamed ? (
            <span className="interspan-avatar-named"><span className="interspan-avatar-name">{name}</span><span className="interspan-avatar-marks">{props.marks}</span></span>
          ) : <span className="interspan-avatar-name">{name}</span>}
          {description && <span className="interspan-avatar-detail">{description}</span>}
        </span>
      )}
      {props.showName && props.marks && !isNamed ? <span className="interspan-avatar-marks">{props.marks}</span> : null}
      {props.presence && <span className="interspan-visually-hidden" role="img" aria-label={presenceWord(props.presence)} />}
    </span>
  );
}
