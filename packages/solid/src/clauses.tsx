import { For, Show, type JSX } from "solid-js";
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
export function Clauses(props: { items: ClauseItem[]; numbered?: boolean; size?: "body" | "lead"; hang?: boolean }) {
  return (
    <ol class="interspan-clauses" data-size={props.size ?? "body"} data-hang={flag(props.hang)}>
      <For each={props.items}>
        {(item) => {
          const id = item.id ?? slug(item.number ? `${item.number} ${item.title}` : item.title);
          const base = item.number?.replace(/\.$/, "");
          return (
            <li>
              <h3 id={id}>
                <Show when={item.number}>
                  <span class="interspan-clauses-number">{item.number}</span>
                </Show>
                <a href={`#${id}`}>{item.title}</a>
              </h3>
              <Show when={item.paragraphs.length}>
                <ol>
                  <For each={item.paragraphs}>
                    {(paragraph, j) => (
                      <li>
                        <Show when={props.numbered}>
                          <span class="interspan-clauses-number">{base ? `${base}.${j() + 1}` : j() + 1}</span>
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
      </For>
    </ol>
  );
}

/** "5.1 Prepaid gateway credits" becomes "5-1-prepaid-gateway-credits". */
const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
