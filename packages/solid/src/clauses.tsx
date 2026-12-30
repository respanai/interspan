import { createMemo, For, Show, type JSX } from "solid-js";
import { Keyed } from "./keyed";
import { anchorsOf } from "./anchor";
import { flag } from "./flag";

export type ClauseItem = {
  /** The clause's heading. */
  title: string;
  /** Shown as given, hanging in the gutter: "1.", "5.1". Without one the heading has no number, as a preamble. */
  number?: string;
  /** The anchor. Default: the slug of the number and title, so "5.1 Prepaid gateway credits" is "5-1-prepaid-gateway-credits". */
  id?: string;
  /** One paragraph each. */
  paragraphs: JSX.Element[];
};

/**
 * The clauses of a legal page, numbered as written. Every number hangs in the gutter, so the words keep one left edge.
 * `numbered` numbers each paragraph under its clause's number: 5.1, 5.2. Off by default, since legal text carries its own numbers.
 * `size` "lead" sets clause headings at lead size, for long documents where each clause reads as a section.
 * The numbers stand in a column inside the clauses' own box, so in a card, a frame or a narrow column they never land on
 * what is beside it. `hang` moves them out into the page's margin, so the words line up with the page's other text:
 * for a full legal page, where that margin is empty.
 */
export function Clauses(props: {
  /** What it holds, in order. */
  items: ClauseItem[];
  /** Numbers each paragraph under its clause: 5.1, 5.2. */
  numbered?: boolean;
  /** lead sets the clauses' names larger, for a long document. */
  size?: "body" | "lead";
  /** Moves the numbers out into the page's margin. */
  hang?: boolean;
}) {
  const anchors = createMemo(() => anchorsOf(props.items.map((item) => ({ title: item.number ? `${item.number} ${item.title}` : item.title, id: item.id }))));
  return (
    <ol class="interspan-clauses" data-size={props.size ?? "body"} data-hang={flag(props.hang)}>
      <Keyed each={props.items} by={(item) => item.id ?? `item{item.number ?? ""} item{item.title}`}>
        {(item, i) => {
          const id = () => anchors()[i()];
          const base = () => item().number?.replace(/\.$/, "");
          return (
            <li>
              <h3 id={id()}>
                <Show when={item().number}>
                  <span class="interspan-clauses-number">{item().number}</span>
                </Show>
                <a href={`#${id()}`}>{item().title}</a>
              </h3>
              <Show when={item().paragraphs.length}>
                <ol>
                  <For each={item().paragraphs}>
                    {(paragraph, j) => (
                      <li>
                        <Show when={props.numbered}>
                          <span class="interspan-clauses-number">{base() ? `${base()}.${j() + 1}` : j() + 1}</span>
                        </Show>
                        {paragraph}
                      </li>
                    )}
                  </For>
                </ol>
              </Show>
            </li>
          );
        }}
      </Keyed>
    </ol>
  );
}
