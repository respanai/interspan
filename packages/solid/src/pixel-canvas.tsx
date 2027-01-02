import { createContext, createEffect, onCleanup, useContext, type Accessor } from "solid-js";
import type { Drawing } from "./pixel-grid";
import { playPixels } from "./pixel-player";
import type { AwardTier } from "./pixels";

/** Whether the pictures inside play by themselves as they come into view. They do, except where many stand side by side and only one should. */
export const PixelsOpen = createContext<Accessor<boolean>>(() => true);

/** A pixel picture that moves (pixel-player.ts). It says nothing, so a screen reader passes it by. */
export function PixelCanvas(props: { class: string; picture: { draw: Drawing; still: number; loop?: number }; tier?: AwardTier; cells?: number }) {
  const opens = useContext(PixelsOpen);
  let canvas!: HTMLCanvasElement;
  createEffect(() => onCleanup(playPixels(canvas, props.picture, { tier: props.tier, opens: opens(), cells: props.cells })));
  return <canvas ref={canvas} class={props.class} aria-hidden="true" />;
}
