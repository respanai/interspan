import type { ReactNode } from "react";
import { flag } from "./flag";

export type StepItem = {
  /** What to do, in a few words. It is the step's heading and, made into a slug, its anchor. */
  title: string;
  /** The words, code and pictures of the step. */
  content: ReactNode;
};

/**
 * Steps to follow in order. Each number stands in a column inside the steps' own box, beside its heading.
 * `hang` moves the numbers out into the page's margin, so the headings line up with the page's other text: for a full
 * page, where that margin is empty. A phone has no margin to spare, so there they always stand inside.
 */
export function Steps(props: { items: StepItem[]; hang?: boolean }) {
  return (
    <ol className="interspan-steps" data-hang={flag(props.hang)}>
      {props.items.map((item, i) => (
        <li key={item.title}>
          <h3 id={slug(item.title)}>
            <span className="interspan-steps-number" aria-hidden="true">
              {i + 1}
            </span>
            <a href={`#${slug(item.title)}`}>{item.title}</a>
          </h3>
          <div className="interspan-steps-content">{item.content}</div>
        </li>
      ))}
    </ol>
  );
}

/** "Add the styles" becomes "add-the-styles". */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
