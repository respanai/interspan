import type { ReactNode } from "react";
import { Code, Table } from "interspan/pages";
import components from "@/props.json";

type Known = Record<string, { required: boolean; doc: string; type: string }>;

/** A prop, or a few that go together ("value, onChange"); what it does or takes; its default, when it has one. */
export type PropRow = [name: string, does: ReactNode, fallback?: string];

/** A line of a few words ends without a period; two sentences keep both of theirs. */
const line = (does: ReactNode) => (typeof does === "string" && /^[^.]*[^.]\.$/.test(does) ? does.slice(0, -1) : does);

const isPassedOn = (name: string) => /^(data|aria)-/.test(name);

/**
 * A component's props, all of them: the rows as written, then any the page leaves out, in the words of the comment over it in
 * the source. Which are required comes from the types. The build fails on a row that names no prop, and on a prop nobody
 * has described.
 */
export function Props(props: { of: string; rows?: PropRow[] }) {
  const known = (components as Record<string, Known>)[props.of];
  if (!known) throw new Error(`Props: there is no component ${props.of}`);
  const rows = props.rows ?? [];
  const named = new Set(rows.flatMap(([name]) => name.split(", ")));
  for (const name of named) {
    // items[].href is a part of a prop, and data-* stands for many.
    const own = name.replace(/\[\].*|\..*/, "");
    if (!(own in known) && !/\*|-/.test(own)) throw new Error(`Props: ${props.of} has no prop ${name}`);
  }
  const rest = Object.entries(known).flatMap(([name, prop]): PropRow[] => {
    if (named.has(name) || isPassedOn(name)) return [];
    const does = prop.doc || (name === "children" ? "What it holds" : "");
    if (!does) throw new Error(`Props: say what ${props.of}.${name} does, in a row or in a comment over it`);
    return [[name, does]];
  });
  const passedOn = Object.keys(known).filter((name) => isPassedOn(name) && !named.has(name));
  if (passedOn.length) rest.push([[...(named.has("data-*") ? [] : ["data-*"]), ...passedOn].join(", "), "Passed on as given"]);
  const fallback = (name: string) => {
    const [first = ""] = name.split(", ");
    const prop = known[first];
    return prop?.required ? "Required" : prop?.type === "boolean" ? "false" : "None";
  };
  return (
    <Table
      columns={[{ name: "Prop", nowrap: true }, { name: "What it does", under: true }, { name: "Default", tone: "secondary", narrow: true }]}
      rows={[...rows, ...rest].map(([name, does, own]) => [
        <Code key="name" copy>
          {name}
        </Code>,
        line(does),
        own ?? fallback(name),
      ])}
    />
  );
}

/** The parts of something a component takes, such as one item of a list, or the choices of a prop, in the same table. */
export function Shape(props: { /** What each line is: Item, Field, Option. */ name: string; /** A list of choices, none with a default. */ plain?: boolean; rows: PropRow[] }) {
  const name = { name: props.name, nowrap: true };
  const does = { name: props.plain ? "Use" : "What it does", under: true };
  return (
    <Table
      columns={props.plain ? [name, does] : [name, does, { name: "Default", tone: "secondary", narrow: true }]}
      rows={props.rows.map(([own, text, fallback]) => [
        <Code key="name" copy>
          {own}
        </Code>,
        line(text),
        ...(props.plain ? [] : [fallback ?? "None"]),
      ])}
    />
  );
}
