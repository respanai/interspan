import type { ReactNode } from "react";

/** What a thing is in each mode. Both are in the page; the mode on <html> shows one, before the first paint. */
export function ByMode(props: { light: ReactNode; dark: ReactNode }) {
  return (
    <>
      <span className="by-mode" data-for="light">
        {props.light}
      </span>
      <span className="by-mode" data-for="dark">
        {props.dark}
      </span>
    </>
  );
}
