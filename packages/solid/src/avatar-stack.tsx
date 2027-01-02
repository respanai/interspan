import { For, Show } from "solid-js";

import { Avatar, type AvatarKind } from "./avatar";
import { initialsOf } from "./initials";
import { Tooltip } from "./tooltip";
import { say } from "./words";

/** What they may do, when it differs: the owner has a quiet gray ring and stands apart, an editor the plain one, a viewer is faint
 * with a dashed one. Said after the name. */
export type AvatarStackRole = "owner" | "editor" | "viewer";
export type AvatarStackPerson = { name: string; src?: string; kind?: AvatarKind; role?: AvatarStackRole };

const SHOWN = 5;
/** One letter: a second would run under the next face. */
const letterOf = (name: string) => [...initialsOf(name)].slice(0, 1).join("");

type StackProps = { people: AvatarStackPerson[]; label: string };
const wordsOf = (props: StackProps) => `${props.label} ${props.people.map((person) => (person.role ? `${person.name} (${say(person.role)})` : person.name)).join(", ")}`;

/** The faces alone. In a row that is one button they take no focus of their own, and their names show as its title. */
export function AvatarFaces(props: StackProps & { isAlone?: boolean }) {
  return (
    <span class="interspan-avatar-stack" role="img" aria-label={wordsOf(props)} title={props.isAlone ? undefined : wordsOf(props)} tabIndex={props.isAlone ? 0 : undefined}>
      <For each={props.people.slice(0, SHOWN)}>{(person) => <span class="interspan-avatar-stack-face" data-role={person.role}><Avatar name={letterOf(person.name)} src={person.src} kind={person.kind} round /></span>}</For>
      <Show when={props.people.length > SHOWN}>
        <span class="interspan-avatar-stack-more">+{props.people.length - SHOWN}</span>
      </Show>
    </span>
  );
}

/** A few people as one small mark, each round face over the edge of the one before: who has read a message, who is in a room. Five show, and a count stands for the rest. Every name is in the tooltip. */
export function AvatarStack(props: {
  /** Who, in the order they stand. */
  people: AvatarStackPerson[];
  /** What they have in common, before their names in the tooltip and read out: "Read by". */
  label: string;
}) {
  return (
    <Show when={props.people.length}>
      <Tooltip content={wordsOf(props)}>
        <AvatarFaces people={props.people} label={props.label} isAlone />
      </Tooltip>
    </Show>
  );
}
