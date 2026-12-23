import type { ReactNode } from "react";
import { anchorsOf } from "./anchor";
import { flag } from "./flag";
import { say } from "./words";

export type StepItem = {
  /** What to do, in a few words. It is the step's heading and, made into a slug, its anchor. */
  title: string;
  /** The words, code and pictures of the step. */
  content: ReactNode;
  /** The reader has done it: a tick stands where the number was, and nothing moves. */
  done?: boolean;
};

/**
 * Steps to follow in order. Each number stands in a column inside the steps' own box, beside its heading.
 * `hang` moves the numbers out into the page's margin, so the headings line up with the page's other text: for a full
 * page, where that margin is empty. A phone has no margin to spare, so there they always stand inside.
 * `as` is the level the titles are read out at: h2 where the steps stand right under the page's title. They look the same.
 */
export function Steps(props: {
  /** What it holds, in order. */
  items: StepItem[];
  /** Moves the numbers out into the page's margin. */
  hang?: boolean;
  /** The element it is. It looks the same. */
  as?: "h2" | "h3";
}) {
  const Title = props.as ?? "h3";
  const anchors = anchorsOf(props.items);
  return (
    <ol className="interspan-steps" data-hang={flag(props.hang)}>
      {props.items.map((item, i) => (
        <li key={anchors[i]} data-done={flag(item.done)}>
          <Title id={anchors[i]}>
            <span className="interspan-steps-number" aria-hidden="true">
              {item.done ? <Tick /> : i + 1}
            </span>
            {item.done ? <span className="interspan-visually-hidden">{say("Done")}: </span> : null}
            <a href={`#${anchors[i]}`}>{item.title}</a>
          </Title>
          <div className="interspan-steps-content">{item.content}</div>
        </li>
      ))}
    </ol>
  );
}

const Tick = () => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="m2 6.5 2.5 2.5 5.5-6" />
  </svg>
);
