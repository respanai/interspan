"use client";
import type { ReactNode } from "react";
import type { AvatarDecoration } from "./decoration-art";
import { PixelCanvas } from "./pixel-canvas";
import { palettes } from "./pixel-grid";
import { scenes } from "./pixel-scenes";

/**
 * The head of a person's page, or of their card: the scene of what they wear, moving, and under it who they are. Give it an
 * `Avatar` with `size="profile"` first, whose picture stands over the scene's lower edge. In a HoverCard it is the whole
 * card, to its edges.
 */
export function ProfileBanner(props: {
  /** What they wear, as on their Avatar: its art sets the scene, its tier the colors. */
  decoration: AvatarDecoration;
  /** Who they are: an Avatar of size profile, then anything about them. */
  children?: ReactNode;
}) {
  const { art, tier } = props.decoration;
  return (
    <div className="interspan-profile-banner">
      <div className="interspan-profile-banner-scene" style={{ backgroundColor: `rgb(${palettes[tier].main[0].join(" ")})` }}>
        <PixelCanvas className="interspan-profile-banner-pixels" picture={scenes[art]} tier={tier} />
      </div>
      {props.children ? <div className="interspan-profile-banner-content">{props.children}</div> : null}
    </div>
  );
}
