import { For, Show, type JSX } from "solid-js";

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
  marks?: JSX.Element;
  /** @deprecated Use `description`. */
  detail?: string;
}) {
  // With more under the name, what follows the name stays on its line.
  const isNamed = () => Boolean(props.marks && (props.description || props.detail || props.size === "profile"));
  // The flag stays with the last word, so it is never alone on a line.
  const lastWord = () => props.name.lastIndexOf(" ") + 1;
  const name = () => (
    <Show when={props.place} fallback={props.name}>
      {(place) => <>{props.name.slice(0, lastWord())}<span class="interspan-avatar-place">{props.name.slice(lastWord())}<CountryFlag {...place()} /></span></>}
    </Show>
  );
  const mark = () => (
    <span class="interspan-avatar-mark" aria-hidden="true">
      {props.size === "icon" ? initialOf(props.name) : initialsOf(props.name)}
      <Show when={props.src} keyed>
        {src => <img ref={syncPhoto} src={src} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"
          onLoad={e => syncPhoto(e.currentTarget)} onError={e => syncPhoto(e.currentTarget)} />}
      </Show>
      <Show when={props.decoration}>
        {(decoration) => (
          <Show
            when={props.size === "profile"}
            fallback={
              <svg class="interspan-avatar-decoration interspan-pixels" data-art={decoration().art} data-tier={decoration().tier} viewBox="0 0 16 16" shape-rendering="crispEdges">
                <For each={decorationPaths(decoration())}>{({ shade, band, fill, d }) => <path fill={fill} data-shade={shade} data-band={band} d={d} />}</For>
              </svg>
            }
          >
            <PixelCanvas class="interspan-avatar-decoration" picture={decorations[decoration().art]} tier={decoration().tier} cells={DECORATION_CELLS} />
          </Show>
        )}
      </Show>
    </span>
  );
  return (
    <span class="interspan-avatar" data-kind={props.kind ?? "person"} data-size={props.size === "medium" ? "large" : (props.size ?? "small")} data-round={props.round ? "" : undefined}>
      <Show when={props.presence} fallback={mark()}>
        {(presence) => <span class="interspan-avatar-seat">{mark()}<span class="interspan-avatar-presence" data-presence={presence()} /></span>}
      </Show>
      <Show when={props.showName}>
        <span class="interspan-avatar-text">
          <Show when={isNamed()} fallback={<span class="interspan-avatar-name">{name()}</span>}>
            <span class="interspan-avatar-named"><span class="interspan-avatar-name">{name()}</span><span class="interspan-avatar-marks">{props.marks}</span></span>
          </Show>
          <Show when={props.description ?? props.detail}>
            <span class="interspan-avatar-detail">{props.description ?? props.detail}</span>
          </Show>
        </span>
        <Show when={props.marks && !isNamed()}>
          <span class="interspan-avatar-marks">{props.marks}</span>
        </Show>
      </Show>
      <Show when={props.presence}>{(presence) => <span class="interspan-visually-hidden" role="img" aria-label={presenceWord(presence())} />}</Show>
    </span>
  );
}
