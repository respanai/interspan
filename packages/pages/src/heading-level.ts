"use client";
import { createContext } from "react";

/** The level of the title that what is here stands under, 0 where none is given: a heading inside is read out one below it. */
export const HeadingLevel = createContext(0);

/** By level, from 0. */
export const HEADINGS = ["h1", "h1", "h2", "h3", "h4", "h5", "h6"] as const;
export type HeadingTag = (typeof HEADINGS)[number];
/** A heading's own level, or the next one down where it stands under a title that high. */
export const levelUnder = (level: number, own = 1) => Math.min(6, Math.max(own, level + 1)) as 1 | 2 | 3 | 4 | 5 | 6;
