import type { JSX } from "solid-js";

/**
 * A note in the margin beside the paragraph it belongs to, the way a printed book keeps an aside out of the line of reading.
 * On a page with contents beside it, the note sits in the fourth column, level with the paragraph's first line.
 * Narrower, it follows the paragraph on a hairline.
 */
export function Sidenote(props: {
  /** The words in the margin. */
  note: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <div class="interspan-sidenote">
      {props.children}
      <div class="interspan-sidenote-note" role="note">
        {props.note}
      </div>
    </div>
  );
}
