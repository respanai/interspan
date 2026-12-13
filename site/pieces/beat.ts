"use client";
import { useState } from "react";

/** What every piece on the wall is given: how many times the wall has moved it on. A piece that performs reads it; a still piece ignores it. */
export type PieceProps = { beat: number };

/** A value the wall moves on by itself, beat by beat, that a visitor can still set. Their choice holds until the next beat;
 *  the wall never moves a piece under the pointer, so it holds for as long as they are there. */
export function useBeatValue<T>(beat: number, steps: readonly T[]): [T, (value: T) => void] {
  const [picked, setPicked] = useState<{ beat: number; value: T } | null>(null);
  const value = picked && picked.beat === beat ? picked.value : (steps[beat % steps.length] as T);
  return [value, (next) => setPicked({ beat, value: next })];
}
