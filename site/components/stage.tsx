"use client";
import { useEffect, type ReactNode, type SyntheticEvent } from "react";

const CLASS = { example: "example-stage", showcase: "stage", index: "index-preview" } as const;

/** Where a specimen stands. Its links and forms answer a click as they would on a site, without taking the reader away. */
export function Stage(props: { kind: keyof typeof CLASS; children: ReactNode }) {
  const hold = (e: SyntheticEvent) => {
    if (e.type === "submit" || (e.target as Element).closest("a[href]")) e.preventDefault();
  };
  return (
    <div className={CLASS[props.kind]} onClickCapture={hold} onSubmitCapture={hold}>
      {props.children}
    </div>
  );
}

/** For the demo sites: a link to a part of the made-up site that the demo leaves out answers a click without moving the page. */
export function HoldMissingParts() {
  useEffect(() => {
    const hold = (e: MouseEvent) => {
      const href = (e.target as Element).closest("a[href]")?.getAttribute("href");
      if (href?.startsWith("#") && !document.getElementById(decodeURIComponent(href.slice(1)))) e.preventDefault();
    };
    document.addEventListener("click", hold, true);
    return () => document.removeEventListener("click", hold, true);
  }, []);
  return null;
}
