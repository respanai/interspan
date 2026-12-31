import { Show, type JSX } from "solid-js";
import type { AvatarDecoration } from "./decoration-art";
import { PixelCanvas } from "./pixel-canvas";
import { palettes } from "./pixel-grid";
import { scenes } from "./pixel-scene";

/**
 * The head of a person's page, or of their card: the scene of what they wear, and under it who they are. It moves for five
 * seconds as it comes into view, then while it is pointed at. Give it an `Avatar` with `size="profile"` first, whose
 * picture stands over the scene's lower edge. In a HoverCard it is the whole card, to its edges.
 */
export function ProfileBanner(props: {
  /** What they wear, as on their Avatar: its art sets the scene, and its tier the colors of those that have none of their own. */
  decoration: AvatarDecoration;
  /** Who they are: an Avatar of size profile, then anything about them. */
  children?: JSX.Element;
}) {
  return (
    <div class="interspan-profile-banner">
      <div class="interspan-profile-banner-scene" style={{ "background-color": `rgb(${(scenes[props.decoration.art].ground ?? palettes[props.decoration.tier].main[0]).join(" ")})` }}>
        <PixelCanvas class="interspan-profile-banner-pixels" picture={scenes[props.decoration.art]} tier={props.decoration.tier} />
      </div>
      <Show when={props.children}>
        {(children) => <div class="interspan-profile-banner-content">{children()}</div>}
      </Show>
    </div>
  );
}
