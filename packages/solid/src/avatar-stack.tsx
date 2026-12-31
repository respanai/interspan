import { For, Show } from "solid-js";

import { Avatar, type AvatarKind } from "./avatar";
import { initialsOf } from "./initials";
import { Tooltip } from "./tooltip";

export type AvatarStackPerson = { name: string; src?: string; kind?: AvatarKind };

const SHOWN = 5;
/** One letter: a second would run under the next face. */
const letterOf = (name: string) => [...initialsOf(name)].slice(0, 1).join("");

/** A few people as one small mark, each round face over the edge of the one before: who has read a message, who is in a room. Five show, and a count stands for the rest. Every name is in the tooltip. */
export function AvatarStack(props: {
  /** Who, in the order they stand. */
  people: AvatarStackPerson[];
  /** What they have in common, before their names in the tooltip and read out: "Read by". */
  label: string;
}) {
  const words = () => `${props.label} ${props.people.map((person) => person.name).join(", ")}`;
  return (
    <Show when={props.people.length}>
      <Tooltip content={words()}>
        <span class="interspan-avatar-stack" role="img" aria-label={words()} tabIndex={0}>
          <For each={props.people.slice(0, SHOWN)}>{(person) => <Avatar name={letterOf(person.name)} src={person.src} kind={person.kind} round />}</For>
          <Show when={props.people.length > SHOWN}>
            <span class="interspan-avatar-stack-more">+{props.people.length - SHOWN}</span>
          </Show>
        </span>
      </Tooltip>
    </Show>
  );
}
