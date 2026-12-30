import { For, Show } from "solid-js";

import { decorationArt, type AvatarDecoration } from "./decoration-art";
import { initialsOf } from "./initials";
import { PixelCanvas } from "./pixel-canvas";
import { DECORATION_CELLS, decorations } from "./pixel-decorations";
import { pixelPaths } from "./pixels";

export type AvatarKind = "person" | "agent" | "system";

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
  /** small in a line of words, large beside a name, profile at the head of a person's page or card. "medium" is the old name of large, kept for now. */
  size?: "small" | "large" | "profile" | "medium";
  /** A circle, for a face among round ones. Square otherwise. */
  round?: boolean;
  /** Something earned, hung over the picture's edge: what it is and its tier. It takes no room. At size profile it moves for five seconds, then under a pointer; smaller, only under a pointer. */
  decoration?: AvatarDecoration;
  /** The name stands beside it. */
  showName?: boolean;
  /** More on it, beside the name: a role, a handle. */
  description?: string;
  /** @deprecated Use `description`. */
  detail?: string;
}) {
  return (
    <span class="interspan-avatar" data-kind={props.kind ?? "person"} data-size={props.size === "medium" ? "large" : (props.size ?? "small")} data-round={props.round ? "" : undefined}>
      <span class="interspan-avatar-mark" aria-hidden="true">
        {initialsOf(props.name)}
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
                  <For each={pixelPaths(decorationArt[decoration().art], decoration().tier)}>{({ shade, band, d }) => <path data-shade={shade} data-band={band} d={d} />}</For>
                </svg>
              }
            >
              <PixelCanvas class="interspan-avatar-decoration" picture={decorations[decoration().art]} tier={decoration().tier} cells={DECORATION_CELLS} />
            </Show>
          )}
        </Show>
      </span>
      <Show when={props.showName}>
        <span class="interspan-avatar-text">
          <span class="interspan-avatar-name">{props.name}</span>
          <Show when={props.description ?? props.detail}>
            <span class="interspan-avatar-detail">{props.description ?? props.detail}</span>
          </Show>
        </span>
      </Show>
    </span>
  );
}
