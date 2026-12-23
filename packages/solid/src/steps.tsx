import { createMemo, type JSX } from "solid-js";
import { Keyed, lasting } from "./keyed";
import { Dynamic } from "solid-js/web";
import { anchorsOf } from "./anchor";
import { flag } from "./flag";
import { say } from "./words";

export type StepItem = {
  /** What to do, in a few words. It is the step's heading and, made into a slug, its anchor. */
  title: string;
  /** The words, code and pictures of the step. As a function, `() => <Field />`, it is drawn once and kept when the list is given again with new data. */
  content: JSX.Element | (() => JSX.Element);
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
  const anchors = createMemo(() => anchorsOf(props.items));
  return (
    <ol class="interspan-steps" data-hang={flag(props.hang)}>
      <Keyed each={props.items} by={(item) => item.title}>
        {(item, i) => (
          <li data-done={flag(item().done)}>
            <Dynamic component={props.as ?? "h3"} id={anchors()[i()]}>
              <span class="interspan-steps-number" aria-hidden="true">
                {item().done ? <Tick /> : i() + 1}
              </span>
              {item().done ? <span class="interspan-visually-hidden">{say("Done")}: </span> : null}
              <a href={`#${anchors()[i()]}`}>{item().title}</a>
            </Dynamic>
            <div class="interspan-steps-content">{lasting(() => item().content)()}</div>
          </li>
        )}
      </Keyed>
    </ol>
  );
}

const Tick = () => (
  <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5">
    <path d="m2 6.5 2.5 2.5 5.5-6" />
  </svg>
);
