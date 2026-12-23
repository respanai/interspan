import { createMemo, Show, useContext, type JSX } from "solid-js";
import { flag } from "./flag";
import { Anchor } from "./link";
import { isFew, markedName, type NameMatch, type NamePart } from "./name-marks";
import { NameWithoutTip, Tooltip } from "./tooltip";
import { WordButton } from "./word-button";

export type NameProps = {
  /** What it is called. */
  name: string;
  /** An icon, a ProviderLogo or an Avatar before the name, at an icon's size. */
  mark?: JSX.Element;
  /** Its own page. Without one it is words, as in a row that is a link itself. */
  href?: string;
  /** The name machines use: "claude-opus-5-5". In the tooltip. */
  code?: string;
  /** Beside the name too, quietly. */
  showCode?: boolean;
  /** What the name means, in a sentence. Its words are underlined, and say it under the pointer or in focus. */
  help?: string;
  /** What is wrong with it, as a square after the name. The words are in the tooltip and read out. */
  state?: { tone: "warning" | "error"; label: string };
  /** What was searched for, marked in the name, or in the code where only that has it. Or the place of each letter found, from 0. */
  match?: NameMatch;
  /** Onto more lines, in place of an ellipsis: where the name is the thing to read. */
  wrap?: boolean;
};

const Marked = (props: { parts: NamePart[] }) => <>{props.parts.map((part) => (part.isFound ? <mark>{part.text}</mark> : part.text))}</>;

/**
 * The name of a thing, in a sentence or a table's cell: a project, a person, a model. It stands on the line of the words
 * around it, in their type. One line, ended by an ellipsis where there is no room, with the whole name in a tooltip.
 * Where it opens a HoverCard it has no tooltip, since the card says more: give the card the same `state`.
 */
export function Name(props: NameProps) {
  const place = useContext(NameWithoutTip);
  const isTold = place === "head";
  const parts = createMemo(() => markedName(props.name, props.code, props.showCode, props.match));
  // Read once: an element is made again at every read.
  const mark = createMemo(() => props.mark);
  const help = () => (place ? undefined : props.help);
  const hidden = () => [parts().code.length ? undefined : props.code, props.state?.label, help()].filter(Boolean).join(", ");
  const Body = () => (
    <>
      <Show when={mark()}>
        <span class="interspan-name-mark" aria-hidden="true">
          {mark()}
        </span>
      </Show>
      <span class="interspan-name-words">
        <span class="interspan-name-text">
          <Marked parts={parts().name} />
        </span>
        <Show when={parts().code.length}>
          <span class="interspan-name-code">
            {" "}
            <Marked parts={parts().code} />
          </span>
        </Show>
      </span>
      <Show when={props.state}>
        {(state) =>
          isTold ? (
            <span class="interspan-name-told" data-tone={state().tone}>
              <span class="interspan-visually-hidden">, </span>
              {state().label}
            </span>
          ) : (
            <span class="interspan-name-state" data-tone={state().tone}>
              <span class="interspan-visually-hidden">, {state().label}</span>
            </span>
          )
        }
      </Show>
    </>
  );
  const Whole = () => (
    <Show
      when={props.href}
      fallback={
        <Show
          when={help()}
          fallback={
            <span class="interspan-name" data-wrap={flag(props.wrap)} data-few={flag(isFew(parts()))} data-told={flag(isTold && Boolean(props.state))}>
              <Body />
            </span>
          }
        >
          <WordButton class="interspan-name" data-wrap={flag(props.wrap)} data-few={flag(isFew(parts()))} data-help="">
            <Body />
          </WordButton>
        </Show>
      }
    >
      {(href) => (
        <Anchor class="interspan-name" data-wrap={flag(props.wrap)} data-few={flag(isFew(parts()))} data-told={flag(isTold && Boolean(props.state))} data-help={flag(Boolean(help()))} href={href()}>
          <Body />
        </Anchor>
      )}
    </Show>
  );
  if (place) return <Whole />;
  return (
    <Tooltip content={parts().code.length ? `${props.name} ${props.code}` : props.name} detail={hidden() || undefined} whenCut={!hidden()}>
      <Whole />
    </Tooltip>
  );
}
