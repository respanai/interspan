"use client";
import { createContext, useContext, type ReactNode } from "react";

const Zone = createContext<string | undefined>(undefined);

/**
 * The time zone everything inside is counted in: each Time, and each chart that names none of its own. Put one around the
 * app, and a switch between UTC and local changes them all.
 */
export function TimeZone(props: {
  /** By its name: "UTC", "America/Los_Angeles". */
  name: string;
  children: ReactNode;
}) {
  return <Zone.Provider value={props.name}>{props.children}</Zone.Provider>;
}

/** The name of the zone around a part of the page. undefined where there is none. */
export const useTimeZone = () => useContext(Zone);
