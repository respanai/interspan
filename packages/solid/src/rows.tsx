import { For, Show } from "solid-js";
import { Anchor } from "./link";

export type RowItem = {
  href: string;
  title: string;
  /** What comes first on the line: a date, a number. */
  lead?: string;
  /** What ends the line: a category, a place. */
  trail?: string;
};

/** A list of things to open, one per ruled line: posts, roles, documents. The whole line is the link. */
export function Rows(props: { items: RowItem[] }) {
  return (
    <ul class="interspan-rows">
      <For each={props.items}>
        {(item) => (
          <li>
            <Anchor href={item.href}>
              <Show when={item.lead}>
                <span class="interspan-rows-lead">{item.lead}</span>
              </Show>
              <span class="interspan-rows-title">{item.title}</span>
              <Show when={item.trail}>
                <span class="interspan-rows-trail">{item.trail}</span>
              </Show>
            </Anchor>
          </li>
        )}
      </For>
    </ul>
  );
}
