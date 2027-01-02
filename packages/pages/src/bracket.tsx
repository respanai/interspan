"use client";
import { useId, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { bracketPlace, bracketStyle, type BracketPlace } from "./bracket-place";
import { ScrollArea } from "./scroll-area";
import { StatusIcon } from "./status-icon";
import { VisuallyHidden } from "./layout";

export type BracketSide = {
  id: string;
  /** Who it is: a small Avatar with the name, alone or in a PressCard. To pick from, the Avatar alone. */
  person: ReactNode;
  /** How they stand, in a few characters, at the end of their line: "3", "120%". */
  value?: string;
};
export type BracketMatch = {
  /** Who meets here, most often two. One alone goes straight through, and null keeps a line open for who is still to come. */
  sides: (BracketSide | null)[];
  /** The id of who goes on. Leave it out until it is decided. */
  won?: string;
  /** Who someone said goes on. It is marked at their line, right or wrong once it is decided, and stands over a match they never reached. */
  pick?: { id: string; name: string };
  /** The sides are only what someone said, as this match is not drawn yet: they stand lighter, and the ids in `out` are struck through. */
  guess?: { out: string[] };
  /** What is special about it, in a word, over its end: "Upset". */
  note?: string;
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
 * A knockout: who met whom, who went on, and the way to the final. Two halves meet at it in the middle, with whoever won
 * over it. In a narrow place, such as a phone, the rounds follow each other, swipe sideways and open where it has got to.
 */
export function Bracket(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** From the first round to the final. The first has one, two, four or eight matches, and is drawn. */
  rounds: BracketRound[];
  /** The id of the reader, whose way through is drawn in blue. */
  own?: string;
  /** Over the final: who won, or who someone said will, as an Avatar of size profile with the name. Null keeps its room until then. */
  champion?: ReactNode;
  /** Every line becomes a button to say who goes on, and `pick` is what is pressed. */
  onPick?: (round: number, match: number, id: string) => void;
}) {
  const root = useRef<HTMLDivElement>(null), id = useId();
  const first = props.rounds[0]?.matches.length ?? 1, now = roundNow(props.rounds, Boolean(props.onPick));
  useLayoutEffect(() => {
    const region = root.current?.querySelector(".interspan-scroll"), head = region?.querySelectorAll('.interspan-bracket-head:not([data-side="end"])')[Math.max(0, now - 1)];
    if (region && head) region.scrollLeft += head.getBoundingClientRect().left - region.getBoundingClientRect().left - parseFloat(getComputedStyle(head.closest(".interspan-bracket-rounds")!).columnGap) / 2;
  }, [now]);
  const head = (round: BracketRound, i: number, match: number) => {
    const place = bracketPlace(first, i, match);
    return (
      <div key={`${i}${place.side}`} className="interspan-bracket-head" data-side={place.side} data-round={i} style={bracketStyle(place) as CSSProperties} aria-hidden={place.side === "end" || undefined}>
        <div id={place.side === "end" ? undefined : `${id}${i}`}>{round.name}</div>
        {round.note ? <div className="interspan-bracket-note">{round.note}</div> : null}
      </div>
    );
  };
  return (
    <div ref={root} className="interspan-bracket" data-rounds={props.rounds.length} data-champion={props.champion !== undefined || undefined}>
      <ScrollArea axis="x" label={props.label}>
        <div className="interspan-bracket-rounds" style={{ "--interspan-bracket-first": first } as CSSProperties}>
          {props.rounds.map((round, i) => {
            const here = Math.max(1, first / 2 ** i);
            return (
              <div key={i} className="interspan-bracket-round">
                {head(round, i, 0)}
                {here > 1 ? head(round, i, here - 1) : null}
                <ol role="list" aria-labelledby={`${id}${i}`}>
                  {Array.from({ length: here }, (_, k) => {
                    const place = bracketPlace(first, i, k);
                    return <Match key={k} match={round.matches[k]} place={place} round={i} own={props.own} champion={here === 1 ? props.champion : undefined} onPick={props.onPick && ((who) => props.onPick!(i, k, who))} />;
                  })}
                </ol>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}

/** The round it has got to: the last one drawn, or while someone picks, the first that is not done. */
function roundNow(rounds: BracketRound[], isPicking: boolean): number {
  if (!isPicking) return rounds.findLastIndex((round) => round.matches.some((match) => match.sides.length && !match.guess));
  const open = rounds.findIndex((round) => !round.matches.length || round.matches.some((match) => !match.pick));
  return open < 0 ? rounds.length - 1 : open;
}

function Match(props: { match: BracketMatch | undefined; place: BracketPlace; round: number; own?: string; champion?: ReactNode; onPick?: (id: string) => void }) {
  const { sides = [], won, pick, guess, note } = props.match ?? {}, isOwn = (id: string | undefined) => (id !== undefined && id === props.own) || undefined;
  const isThere = sides.some((side) => side?.id === pick?.id), isMissed = pick && !isThere && sides.length > 0;
  return (
    <li data-side={props.place.side} data-round={props.round} style={bracketStyle(props.place) as CSSProperties} data-decided={won !== undefined || (props.onPick && pick !== undefined) || undefined} data-drawn={(sides.length > 0 && !guess) || undefined} data-own={(!guess && sides.some((side) => isOwn(side?.id))) || undefined} data-own-won={isOwn(won)}>
      {props.champion ? <div className="interspan-bracket-champion">{props.champion}</div> : null}
      <div className="interspan-bracket-match" data-guess={guess ? true : undefined}>
        {isMissed || note ? (
          <div className="interspan-bracket-over">
            {isMissed ? <span className="interspan-bracket-missed"><Picked is="wrong" /><s>{pick.name}</s></span> : null}
            {note ? <span className="interspan-bracket-special">{note}</span> : null}
          </div>
        ) : null}
        {sides.length && !guess ? null : <VisuallyHidden>Not drawn yet</VisuallyHidden>}
        {sides.map((side, i) => {
          if (!side) return <div key={i} className="interspan-bracket-side" />;
          const isPick = pick?.id === side.id, line = (
            <>
              {side.person}
              {won === side.id ? <VisuallyHidden>goes on</VisuallyHidden> : null}
              {side.value ? <span className="interspan-bracket-value">{side.value}</span> : null}
              {isPick ? <Picked is={won === undefined ? (guess?.out.includes(side.id) ? "wrong" : "open") : won === side.id ? "right" : "wrong"} isPressed={Boolean(props.onPick)} /> : null}
            </>
          );
          const shown = { className: "interspan-bracket-side", "data-out": (won !== undefined && won !== side.id) || undefined, "data-struck": guess?.out.includes(side.id) || undefined };
          return props.onPick ? <button key={side.id} type="button" {...shown} aria-pressed={isPick} onClick={() => props.onPick!(side.id)}>{line}</button> : <div key={side.id} {...shown}>{line}</div>;
        })}
      </div>
    </li>
  );
}

function Picked(props: { is: "open" | "right" | "wrong"; isPressed?: boolean }) {
  return (
    <span className="interspan-bracket-picked" data-is={props.is}>
      <StatusIcon name={props.is === "right" ? "circle-check-filled" : props.is === "wrong" ? "circle-x" : "circle-check"} />
      {props.isPressed ? null : <VisuallyHidden>{props.is === "open" ? "picked" : props.is === "right" ? "picked, right" : "picked, wrong"}</VisuallyHidden>}
    </span>
  );
}
