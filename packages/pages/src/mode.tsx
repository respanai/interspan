import type { ReactNode } from "react";
import type { ModeName } from "./tokens";

/** Everything inside takes the mode: a dark part on a light page, or the reverse. */
export function Mode(props: { name: ModeName; children: ReactNode }) {
  return (
    <div className="interspan interspan-mode" data-mode={props.name}>
      {props.children}
    </div>
  );
}
