"use client";
import { chooseMono, chooseTheme, Command, useMono, useTheme, type CommandItem } from "interspan/pages";

/** The site's search: what was indexed at build time, plus actions that act on this page now. */
export function SiteSearch(props: { items: CommandItem[] }) {
  const theme = useTheme();
  const mono = useMono();
  const actions: CommandItem[] = [
    {
      group: "Actions",
      title: theme === "dark" ? "Switch to light" : "Switch to dark",
      keywords: "theme mode light dark",
      run: () => chooseTheme(theme === "dark" ? "light" : "dark"),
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
