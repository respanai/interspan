"use client";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { ScrollArea } from "./scroll-area";
import { VisuallyHidden } from "./layout";

export type BracketSide = {
  id: string;
  /** Who it is: a small Avatar with the name, alone or in a PressCard. */
  person: ReactNode;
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
  const root = useRef<HTMLDivElement>(null), id = useId();
  const first = props.rounds[0]?.matches.length ?? 0;
  const now = props.rounds.findLastIndex((round) => round.matches.some((match) => match.sides.length));
  useLayoutEffect(() => {
    const region = root.current?.querySelector(".interspan-scroll"), round = region?.querySelectorAll(".interspan-bracket-round")[Math.max(0, now - 1)];
    if (region && round) region.scrollLeft += round.getBoundingClientRect().left - region.getBoundingClientRect().left - parseFloat(getComputedStyle(round.parentElement!).columnGap) / 2;
  }, [now]);
  return (
    <div ref={root} className="interspan-bracket">
      <ScrollArea axis="x" label={props.label}>
        <div className="interspan-bracket-rounds">
          {props.rounds.map((round, i) => (
            <div key={i} className="interspan-bracket-round">
              <div className="interspan-bracket-head">
                <div id={`${id}${i}`}>{round.name}</div>
                {round.note ? <div className="interspan-bracket-note">{round.note}</div> : null}
              </div>
              <ol aria-labelledby={`${id}${i}`}>
                {Array.from({ length: Math.max(1, first / 2 ** i) }, (_, k) => <Match key={k} match={round.matches[k]} own={props.own} />)}
              </ol>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function Match(props: { match: BracketMatch | undefined; own?: string }) {
  const { sides = [], won } = props.match ?? {}, isOwn = (id: string | undefined) => (id !== undefined && id === props.own) || undefined;
  return (
    <li data-decided={won !== undefined || undefined} data-own={sides.some((side) => isOwn(side.id)) || undefined} data-own-won={isOwn(won)}>
      <div className="interspan-bracket-match">
        {sides.length ? null : <VisuallyHidden>Not drawn yet</VisuallyHidden>}
        {sides.map((side) => (
          <div key={side.id} className="interspan-bracket-side" data-out={(won !== undefined && won !== side.id) || undefined}>
            {side.person}
            {won === side.id ? <VisuallyHidden>goes on</VisuallyHidden> : null}
            {side.value ? <span className="interspan-bracket-value">{side.value}</span> : null}
          </div>
        ))}
      </div>
    </li>
  );
}
