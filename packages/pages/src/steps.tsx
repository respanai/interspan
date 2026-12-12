import type { ReactNode } from "react";

export type StepItem = {
  /** What to do, in a few words. It is the step's heading and, made into a slug, its anchor. */
  title: string;
  /** The words, code and pictures of the step. */
  content: ReactNode;
};

/** Steps to follow in order. Each number hangs in the gutter, so the headings and what follows keep the text's left edge. */
export function Steps(props: { items: StepItem[] }) {
  return (
    <ol className="interspan-steps">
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
