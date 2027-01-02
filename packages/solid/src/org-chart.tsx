import { Show, type JSX } from "solid-js";
import { Keyed } from "./keyed";
import { Anchor } from "./link";
import { ScrollArea } from "./scroll-area";

export type OrgPerson = {
  id: string;
  /** Who it is: a large Avatar with the name and the role under it. */
  person: JSX.Element;
  /** Opens their page. Leave it out where `person` is in a PressCard, which then opens on the whole of it. */
  href?: string;
  /** Who reports to them, in order. */
  reports?: OrgPerson[];
};

/**
 * Who reports to whom. Whoever reports to the top stands in a row with their own people under them, joined by lines. Several
 * at the top share the first row, joined by a quieter line. In a narrow place, such as a phone, it is one list with each
 * level set in.
 */
export function OrgChart(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** Who stands at the top, in order: one person, or those who lead together. */
  people: OrgPerson[];
}) {
  return (
    <div class="interspan-org-chart">
      <ScrollArea axis="x" label={props.label}>
        <Reports people={props.people} />
      </ScrollArea>
    </div>
  );
}

function Reports(props: { people: OrgPerson[] }) {
  return (
    <ul>
      <Keyed each={props.people} by={(one) => one.id}>
        {(one) => (
          <li>
            <div class="interspan-org-chart-person"><Show when={one().href} fallback={one().person}>{(href) => <Anchor href={href()}>{one().person}</Anchor>}</Show></div>
            <Show when={one().reports?.length}>
              <Reports people={one().reports ?? []} />
            </Show>
          </li>
        )}
      </Keyed>
    </ul>
  );
}
