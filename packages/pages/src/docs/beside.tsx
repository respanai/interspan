import type { ReactNode } from "react";

/**
 * The text with a rail beside it that stays in view while the text scrolls: a guide's contents, an endpoint's examples.
 * rail: words is the narrow rail, code the wide one. No rail keeps the text at the same width, with the room left empty.
 * narrow: where the rail goes under the desktop width: after the text, or out of the page.
 */
export function Beside({
  rail,
  kind,
  narrow,
  children,
}: {
  rail: ReactNode;
  kind: "words" | "code";
  narrow: "below" | "hidden";
  children: ReactNode;
}) {
  return (
    <div className="interspan-docs-beside" data-rail={kind} data-narrow={narrow}>
      <div className="interspan-docs-beside-text">{children}</div>
      <div className="interspan-docs-beside-rail">
        {rail ? <div className="interspan-docs-beside-stick">{rail}</div> : null}
      </div>
    </div>
  );
}
