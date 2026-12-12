"use client";
import { chooseMono, chooseMode, Command, useMono, useMode, type CommandItem } from "interspan/pages";

/** The site's search: what was indexed at build time, plus actions that act on this page now. */
export function SiteSearch(props: { items: CommandItem[] }) {
  const mode = useMode();
  const mono = useMono();
  const actions: CommandItem[] = [
    {
      group: "Actions",
      title: mode === "dark" ? "Switch to light" : "Switch to dark",
      keywords: "mode theme light dark",
      run: () => chooseMode(mode === "dark" ? "light" : "dark"),
    },
    {
      group: "Actions",
      title: mono === "roboto" ? "Set code in Respan Mono" : "Set code in Roboto Mono",
      keywords: "mono font typeface",
      run: () => chooseMono(mono === "roboto" ? "respan" : "roboto"),
    },
  ];
  return <Command items={[...props.items, ...actions]} placeholder="Search pages, components, tokens and rules" />;
}
