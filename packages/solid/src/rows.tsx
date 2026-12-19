import { For, Match, Show, Switch } from "solid-js";
import { Anchor } from "./link";
import { ChoiceRows, OpenRows, type ChoiceRowsProps, type OpenRowsProps } from "./rows-choice";

export type RowItem = {
  href: string;
  title: string;
  /** What comes first on the line: a date, a number. */
  lead?: string;
  /** What ends the line: a category, a place. */
  trail?: string;
};

/**
 * A list of things, one per line. Give `href`s and each line is a link to open: posts, roles, documents, on ruled lines.
 * Give `value` and `onValueChange` instead and the rows are chosen in place, as a list beside its detail: the chosen
 * row is filled, a second line can sit under each title, and a count or a badge ends it. Up, Down, Home and End move.
 * Give each item an `onOpen` instead, with a `label` for the list, and each row is a button that opens something in
 * place (a dialog, a panel) with the same second line, count and badge, and optional `current` marks the open item.
 */
export function Rows(props: { items: RowItem[]; label?: never } | ChoiceRowsProps | OpenRowsProps) {
  return (
    <Switch fallback={<LinkRows items={props.items as RowItem[]} />}>
      <Match when={"onValueChange" in props}>
        <ChoiceRows {...(props as ChoiceRowsProps)} />
      </Match>
      <Match when={props.label !== undefined}>
        <OpenRows {...(props as OpenRowsProps)} />
      </Match>
    </Switch>
  );
}

function LinkRows(props: { items: RowItem[] }) {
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
