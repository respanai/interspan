"use client";
import { createContext, useContext, useLayoutEffect, useRef } from "react";
import type { Drawing } from "./pixel-grid";
import { playPixels } from "./pixel-player";
import type { AwardTier } from "./pixels";

/** Whether the pictures inside move. They do, except where many stand side by side and only one should. */
export const PixelsMove = createContext(true);

/** A pixel picture that moves (pixel-player.ts). It says nothing, so a screen reader passes it by. */
export function PixelCanvas(props: { className: string; picture: { draw: Drawing; still: number }; tier: AwardTier; cells?: number }) {
  const { picture, tier, cells } = props;
  const isMoving = useContext(PixelsMove);
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => (canvas.current ? playPixels(canvas.current, picture, { tier, isMoving, cells }) : undefined), [picture, tier, isMoving, cells]);
  return <canvas ref={canvas} className={props.className} aria-hidden="true" />;
}
