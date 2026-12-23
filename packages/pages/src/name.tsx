"use client";
import { useContext, type ReactNode } from "react";
import { flag } from "./flag";
import { Anchor } from "./link";
import { isFew, markedName, type NameMatch, type NamePart } from "./name-marks";
import { NameWithoutTip, Tooltip } from "./tooltip";
import { WordButton } from "./word-button";

export type NameProps = {
  /** What it is called. */
  name: string;
  /** An icon, a ProviderLogo or an Avatar before the name, at an icon's size. */
  mark?: ReactNode;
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

const Marked = (props: { parts: NamePart[] }) => props.parts.map((part, i) => (part.isFound ? <mark key={i}>{part.text}</mark> : part.text));

/**
 * The name of a thing, in a sentence or a table's cell: a project, a person, a model. It stands on the line of the words
 * around it, in their type. One line, ended by an ellipsis where there is no room, with the whole name in a tooltip.
 * Where it opens a HoverCard it has no tooltip, since the card says more: give the card the same `state`.
 */
export function Name(props: NameProps) {
  const { state, code } = props;
  const place = useContext(NameWithoutTip);
  const isTold = place === "head";
  const parts = markedName(props.name, code, props.showCode, props.match);
  const help = place ? undefined : props.help;
  const hidden = [parts.code.length ? undefined : code, state?.label, help].filter(Boolean).join(", ");
  const shared = { className: "interspan-name", "data-wrap": flag(props.wrap), "data-few": flag(isFew(parts)), "data-told": flag(isTold && Boolean(state)), "data-help": flag(Boolean(help)) };
  const body = (
    <>
      {props.mark ? (
        <span className="interspan-name-mark" aria-hidden="true">
          {props.mark}
        </span>
      ) : null}
      <span className="interspan-name-words">
        <span className="interspan-name-text">
          <Marked parts={parts.name} />
        </span>
        {parts.code.length ? (
          <span className="interspan-name-code">
            {" "}
            <Marked parts={parts.code} />
          </span>
        ) : null}
      </span>
      {state && !isTold ? (
        <span className="interspan-name-state" data-tone={state.tone}>
          <span className="interspan-visually-hidden">, {state.label}</span>
        </span>
      ) : null}
      {state && isTold ? (
        <span className="interspan-name-told" data-tone={state.tone}>
          <span className="interspan-visually-hidden">, </span>
          {state.label}
        </span>
      ) : null}
    </>
  );
  const name = props.href ? (
    <Anchor {...shared} href={props.href}>
      {body}
    </Anchor>
  ) : help ? (
    <WordButton {...shared}>{body}</WordButton>
  ) : (
    <span {...shared}>{body}</span>
  );
  if (place) return name;
  return (
    <Tooltip content={parts.code.length ? `${props.name} ${code}` : props.name} detail={hidden || undefined} whenCut={!hidden}>
      {name}
    </Tooltip>
  );
}
