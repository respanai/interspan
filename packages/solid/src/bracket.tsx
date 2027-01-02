import { createEffect, createUniqueId, For, Index, on as watch, Show, type JSX } from "solid-js";
import { Keyed } from "./keyed";
import { ScrollArea } from "./scroll-area";
import { VisuallyHidden } from "./layout";

export type BracketSide = {
  id: string;
  /** Who it is: a small Avatar with the name, alone or in a PressCard. */
  person: JSX.Element;
  /** How they stand, in a few characters, at the end of their line: "3", "120%". */
  value?: string;
};
export type BracketMatch = {
  /** Who meets here, most often two. One alone goes straight through. */
  sides: BracketSide[];
  /** The id of who goes on. Leave it out until it is decided. */
  won?: string;
};
export type BracketRound = {
  /** What it is called: "Semifinals". */
  name: string;
  /** When it is, under the name. */
  note?: string;
  /** In order: the first two lead to the first of the next round. Leave it empty, or short, until they are drawn, and their places stand open. */
  matches: BracketMatch[];
};

/**
 * A knockout: who met whom, who went on, and the way to the final. Each round is a column with half the matches of the one
 * before, joined by lines. In a narrow place, such as a phone, it swipes sideways and opens where it has got to.
 */
export function Bracket(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** From the first round to the final. The first has one, two, four or eight matches, and is drawn. */
  rounds: BracketRound[];
  /** The id of the reader, whose way through is drawn in blue. */
  own?: string;
}) {
  let root!: HTMLDivElement;
  const id = createUniqueId(), first = () => props.rounds[0]?.matches.length ?? 0;
  const now = () => props.rounds.findLastIndex((round) => round.matches.some((match) => match.sides.length));
  createEffect(
    watch(now, (at) => {
      const region = root.querySelector(".interspan-scroll"), round = region?.querySelectorAll(".interspan-bracket-round")[Math.max(0, at - 1)];
      if (region && round) region.scrollLeft += round.getBoundingClientRect().left - region.getBoundingClientRect().left - parseFloat(getComputedStyle(round.parentElement!).columnGap) / 2;
    }),
  );
  return (
    <div ref={root} class="interspan-bracket">
      <ScrollArea axis="x" label={props.label}>
        <div class="interspan-bracket-rounds">
          <Index each={props.rounds}>
            {(round, i) => (
              <div class="interspan-bracket-round">
                <div class="interspan-bracket-head">
                  <div id={`${id}${i}`}>{round().name}</div>
                  <Show when={round().note}><div class="interspan-bracket-note">{round().note}</div></Show>
                </div>
                <ol aria-labelledby={`${id}${i}`}>
                  <For each={Array.from({ length: Math.max(1, first() / 2 ** i) }, (_, k) => k)}>{(k) => <Match match={round().matches[k]} own={props.own} />}</For>
                </ol>
              </div>
            )}
          </Index>
        </div>
      </ScrollArea>
    </div>
  );
}

function Match(props: { match: BracketMatch | undefined; own?: string }) {
  const sides = () => props.match?.sides ?? [], won = () => props.match?.won, isOwn = (id: string | undefined) => (id !== undefined && id === props.own ? "true" : undefined);
  return (
    <li data-decided={won() !== undefined ? "true" : undefined} data-own={sides().some((side) => isOwn(side.id)) ? "true" : undefined} data-own-won={isOwn(won())}>
      <div class="interspan-bracket-match">
        <Show when={!sides().length}><VisuallyHidden>Not drawn yet</VisuallyHidden></Show>
        <Keyed each={sides()} by={(side) => side.id}>
          {(side) => (
            <div class="interspan-bracket-side" data-out={won() !== undefined && won() !== side().id ? "true" : undefined}>
              {side().person}
              <Show when={won() === side().id}><VisuallyHidden>goes on</VisuallyHidden></Show>
              <Show when={side().value}><span class="interspan-bracket-value">{side().value}</span></Show>
            </div>
          )}
        </Keyed>
      </div>
    </li>
  );
}
