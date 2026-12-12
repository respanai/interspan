import type { ReactNode } from "react";
import type { ThemeName } from "./tokens";

/** Everything inside takes the theme: a dark part on a light page, or the reverse. Light is for research and company, dark for gateway and platform. */
export function Theme(props: { name: ThemeName; children: ReactNode }) {
  return (
    <div className="paper paper-theme" data-theme={props.name}>
      {props.children}
    </div>
  );
}
