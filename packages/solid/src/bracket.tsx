import { createEffect, createUniqueId, For, Index, on as watch, Show, type JSX } from "solid-js";
import { bracketPlace, bracketStyle, type BracketPlace } from "./bracket-place";
import { ScrollArea } from "./scroll-area";
import { StatusIcon } from "./status-icon";
import { VisuallyHidden } from "./layout";

export type BracketSide = {
  id: string;
  /** Who it is: a small Avatar with the name, alone or in a PressCard. To pick from, the Avatar alone. */
  person: JSX.Element;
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
  champion?: JSX.Element;
  /** Every line becomes a button to say who goes on, and `pick` is what is pressed. */
  onPick?: (round: number, match: number, id: string) => void;
}) {
  let root!: HTMLDivElement;
  const id = createUniqueId(), first = () => props.rounds[0]?.matches.length ?? 1;
  const now = () => roundNow(props.rounds, Boolean(props.onPick));
  createEffect(
    watch(now, (at) => {
      const region = root.querySelector(".interspan-scroll"), head = region?.querySelectorAll('.interspan-bracket-head:not([data-side="end"])')[Math.max(0, at - 1)];
      if (region && head) region.scrollLeft += head.getBoundingClientRect().left - region.getBoundingClientRect().left - parseFloat(getComputedStyle(head.closest(".interspan-bracket-rounds")!).columnGap) / 2;
    }),
  );
  const Head = (own: { round: BracketRound; i: number; match: number }) => {
    const place = () => bracketPlace(first(), own.i, own.match), isCopy = () => place().side === "end";
    return (
      <div class="interspan-bracket-head" data-side={place().side} data-round={own.i} style={bracketStyle(place())} aria-hidden={isCopy() ? "true" : undefined}>
        <div id={isCopy() ? undefined : `${id}${own.i}`}>{own.round.name}</div>
        <Show when={own.round.note}><div class="interspan-bracket-note">{own.round.note}</div></Show>
      </div>
    );
  };
  return (
    <div ref={root} class="interspan-bracket" data-rounds={props.rounds.length} data-champion={props.champion !== undefined ? "true" : undefined}>
      <ScrollArea axis="x" label={props.label}>
        <div class="interspan-bracket-rounds" style={{ "--interspan-bracket-first": first() }}>
          <Index each={props.rounds}>
            {(round, i) => {
              const here = () => Math.max(1, first() / 2 ** i);
              return (
                <div class="interspan-bracket-round">
                  <Head round={round()} i={i} match={0} />
                  <Show when={here() > 1}><Head round={round()} i={i} match={here() - 1} /></Show>
                  <ol role="list" aria-labelledby={`${id}${i}`}>
                    <For each={Array.from({ length: here() }, (_, k) => k)}>
                      {(k) => <Match match={round().matches[k]} place={bracketPlace(first(), i, k)} round={i} own={props.own} champion={here() === 1 ? props.champion : undefined} onPick={props.onPick && ((who) => props.onPick!(i, k, who))} />}
                    </For>
                  </ol>
                </div>
              );
            }}
          </Index>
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

function Match(props: { match: BracketMatch | undefined; place: BracketPlace; round: number; own?: string; champion?: JSX.Element; onPick?: (id: string) => void }) {
  const sides = () => props.match?.sides ?? [], won = () => props.match?.won, pick = () => props.match?.pick, guess = () => props.match?.guess, note = () => props.match?.note;
  const isOwn = (id: string | undefined) => (id !== undefined && id === props.own ? "true" : undefined);
  const missed = () => (sides().length > 0 && !sides().some((side) => side?.id === pick()?.id) ? pick() : undefined);
  return (
    <li data-side={props.place.side} data-round={props.round} style={bracketStyle(props.place)} data-decided={won() !== undefined || (props.onPick && pick() !== undefined) ? "true" : undefined} data-drawn={sides().length > 0 && !guess() ? "true" : undefined} data-own={!guess() && sides().some((side) => isOwn(side?.id)) ? "true" : undefined} data-own-won={isOwn(won())}>
      <Show when={props.champion}><div class="interspan-bracket-champion">{props.champion}</div></Show>
      <div class="interspan-bracket-match" data-guess={guess() ? "true" : undefined}>
        <Show when={missed() || note()}>
          <div class="interspan-bracket-over">
            <Show when={missed()}>{(one) => <span class="interspan-bracket-missed"><Picked is="wrong" /><s>{one().name}</s></span>}</Show>
            <Show when={note()}><span class="interspan-bracket-special">{note()}</span></Show>
          </div>
        </Show>
        <Show when={!sides().length || guess()}><VisuallyHidden>Not drawn yet</VisuallyHidden></Show>
        <Index each={sides()}>
          {(side) => (
            <Show when={side()} fallback={<div class="interspan-bracket-side" />}>
              {(one) => {
                const isPick = () => pick()?.id === one().id, isStruck = () => Boolean(guess()?.out.includes(one().id)), isOut = () => won() !== undefined && won() !== one().id;
                const line = (
                  <>
                    {one().person}
                    <Show when={won() === one().id}><VisuallyHidden>goes on</VisuallyHidden></Show>
                    <Show when={one().value}><span class="interspan-bracket-value">{one().value}</span></Show>
                    <Show when={isPick()}><Picked is={won() === undefined ? (isStruck() ? "wrong" : "open") : won() === one().id ? "right" : "wrong"} isPressed={Boolean(props.onPick)} /></Show>
                  </>
                );
                return (
                  <Show when={props.onPick} fallback={<div class="interspan-bracket-side" data-out={isOut() ? "true" : undefined} data-struck={isStruck() ? "true" : undefined}>{line}</div>}>
                    <button type="button" class="interspan-bracket-side" data-out={isOut() ? "true" : undefined} data-struck={isStruck() ? "true" : undefined} aria-pressed={isPick()} onClick={() => props.onPick!(one().id)}>{line}</button>
                  </Show>
                );
              }}
            </Show>
          )}
        </Index>
      </div>
    </li>
  );
}

function Picked(props: { is: "open" | "right" | "wrong"; isPressed?: boolean }) {
  return (
    <span class="interspan-bracket-picked" data-is={props.is}>
      <StatusIcon name={props.is === "right" ? "circle-check-filled" : props.is === "wrong" ? "circle-x" : "circle-check"} />
      <Show when={!props.isPressed}><VisuallyHidden>{props.is === "open" ? "picked" : props.is === "right" ? "picked, right" : "picked, wrong"}</VisuallyHidden></Show>
    </span>
  );
}
