"use client";
import { createContext, useContext, useLayoutEffect, useRef } from "react";
import type { Drawing } from "./pixel-grid";
import { playPixels } from "./pixel-player";
import type { AwardTier } from "./pixels";

/** Whether the pictures inside play by themselves as they come into view. They do, except where many stand side by side and only one should. */
export const PixelsOpen = createContext(true);

/** A pixel picture that moves (pixel-player.ts). It says nothing, so a screen reader passes it by. */
export function PixelCanvas(props: { className: string; picture: { draw: Drawing; still: number; loop?: number }; tier?: AwardTier; cells?: number }) {
  const { picture, tier, cells } = props;
  const opens = useContext(PixelsOpen);
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => (canvas.current ? playPixels(canvas.current, picture, { tier, opens, cells }) : undefined), [picture, tier, opens, cells]);
  return <canvas ref={canvas} className={props.className} aria-hidden="true" />;
}
