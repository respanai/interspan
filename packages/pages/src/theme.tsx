import type { ReactNode } from "react";
import type { ThemeName } from "./tokens";

/** Everything inside takes the theme: a dark part on a light page, or the reverse. */
export function Theme(props: { name: ThemeName; children: ReactNode }) {
  return (
    <div className="interspan interspan-theme" data-theme={props.name}>
      {props.children}
    </div>
  );
}
