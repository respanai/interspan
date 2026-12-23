import type { ReactNode } from "react";

/**
 * A note in the margin beside the paragraph it belongs to, the way a printed book keeps an aside out of the line of reading.
 * On a page with contents beside it, the note sits in the fourth column, level with the paragraph's first line.
 * Narrower, it follows the paragraph on a hairline.
 */
export function Sidenote(props: {
  /** The words in the margin. */
  note: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="interspan-sidenote">
      {props.children}
      <div className="interspan-sidenote-note" role="note">
        {props.note}
      </div>
    </div>
  );
}
