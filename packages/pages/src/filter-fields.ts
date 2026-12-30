// What a row of filters knows without drawing it: which fields are set, what a set one says, and which of them wait in the
// list at its end. Plain functions, shared by the React and the Solid row.
import { say } from "./words";

type Option = { value: string; label: string; group?: string };
type Named = {
  /** What its value is kept under in `value`. */
  key: string;
  /** What it narrows, in sentence case: "Status". */
  label: string;
};
type Listed<O> = {
  options: readonly O[];
  /** Finds options as someone types, as in Picker. A field with it always stands in the row, since its list is never whole. */
  load?: (words: string, signal: AbortSignal) => Promise<readonly O[]>;
  /** What to type, in the empty search line: "Name or ID". */
  searchFor?: string;
  /** The options of what is set, where `options` may not hold them: a page opened with the filter in its address. */
  chosen?: readonly O[];
};
/** A unit set beside a number: "$" before it, "ms" or "%" after it. */
type Unit = { text: string; side: "before" | "after" };

type One<O> = Named &
  Listed<O> & {
    kind: "one";
    /** What was typed can be picked as it is, for a name the list may not know. It always stands in the row too. */
    allowTyped?: boolean;
    /** A step at the foot of the list, as in Picker: Open project. */
    action?: { name: string; onSelect: () => void };
  } & (
    | { /** What it says while it is not set: "All projects". */ all: string; defaultValue?: never }
    | { /** The option that stands while nothing is picked, when that is not everything: "live". It has no cross. */ defaultValue: string; all?: never }
  );
type Many<O> = Named & Listed<O> & { kind: "many"; /** What it says while it is not set: "All models". */ all: string };
type Words = Named & {
  kind: "text";
  placeholder?: string;
  /** What is wrong with it, in a few words. It holds Apply. */
  validate?: (value: string) => string | null | undefined;
};
type Compare = Named & {
  kind: "compare";
  /** How it is compared, in the words it reads with: "is over", "contains". One alone is not asked for. */
  operators: readonly { value: string; label: string }[];
  /** What is wrong with it, in a few words. It holds Apply. */
  validate?: (value: FilterComparison) => string | null | undefined;
} & (
    | { input: "number"; unit?: Unit; placeholder?: string; options?: never }
    | { input: "text"; placeholder?: string; unit?: never; options?: never }
    | { /** The values it can be compared with, when they are known: picked, not typed. */ options: readonly { value: string; label: string }[]; input?: never; unit?: never; placeholder?: never }
  );
type Range = Named & {
  kind: "range";
  unit?: Unit;
  /** The usual ranges, a press away. A set one reads by its name. */
  presets?: readonly ({ label: string } & FilterRange)[];
};
export type FilterFieldOf<O> = One<O> | Many<O> | Words | Compare | Range;
export type FilterComparison = { operator: string; value: string };
/** Both ends included. One left out has no end. */
export type FilterRange = { min?: number; max?: number };
export type FilterValue = string | readonly string[] | FilterComparison | FilterRange;

type ValueOf<F> = F extends { kind: "many" } ? readonly string[] : F extends { kind: "compare" } ? FilterComparison : F extends { kind: "range" } ? FilterRange : string;
type KeyOf<F> = F extends { key: infer K extends string } ? K : never;
/**
 * What a row of filters holds, by each field's key. A field that is not set is not in it, so {} filters nothing.
 * Given the type of its fields, each value has its own kind's type.
 */
export type FilterValues<Fields extends readonly unknown[] = readonly FilterFieldOf<Option>[]> = {
  readonly [F in Fields[number] as KeyOf<F>]?: ValueOf<F>;
};

type Values = Readonly<Record<string, FilterValue | undefined>>;
type Field = FilterFieldOf<Option>;

/** More fields than this, and the last of them wait in a list until they are set. */
const FIELDS_SHOWN = 5;

/** Typed in a panel, not picked from a list. */
export const isTyped = (field: { kind: Field["kind"] }) => field.kind !== "one" && field.kind !== "many";

export function isSet(field: Field, value: FilterValue | undefined): boolean {
  if (value === undefined || value === "") return false;
  if (field.kind === "one") return value !== field.defaultValue;
  if (field.kind === "many") return (value as readonly string[]).length > 0;
  if (field.kind === "compare") return (value as FilterComparison).value !== "";
  if (field.kind === "range") return (value as FilterRange).min !== undefined || (value as FilterRange).max !== undefined;
  return true;
}

/** The values with some fields changed. One that ends up not set leaves them, so one choice is always one value. */
export function withValues(fields: readonly Field[], values: Values, changes: Values): Values {
  const next: Record<string, FilterValue | undefined> = { ...values };
  for (const [key, value] of Object.entries(changes)) {
    const field = fields.find((f) => f.key === key);
    if (!field || !isSet(field, value)) delete next[key];
    else if (field.kind !== "many") next[key] = value;
    else {
      // In the options' order, whatever order they were picked in.
      const place = new Map(field.options.map((o, i) => [o.value, i]));
      next[key] = [...(value as readonly string[])].sort((a, b) => (place.get(a) ?? Infinity) - (place.get(b) ?? Infinity));
    }
  }
  return next;
}

/** The fields that stand in the row and those that wait, each in the order given. `adding` is one just chosen from the list, not set yet. */
export function splitFields<F extends Field>(fields: readonly F[], values: Values, adding: string | null) {
  const stands = (field: Field, i: number) =>
    fields.length <= FIELDS_SHOWN ||
    i < FIELDS_SHOWN - 1 ||
    field.key === adding ||
    isSet(field, values[field.key]) ||
    ((field.kind === "one" || field.kind === "many") && field.load !== undefined) ||
    (field.kind === "one" && field.allowTyped === true);
  return { shown: fields.filter(stands), waiting: fields.filter((f, i) => !stands(f, i)) };
}

const BREAK = "\u0000";
/** Every choice the waiting fields offer, in one list: first those that open a panel to type in, then each field's own options under its name. */
export function waitingOptions<O extends Option>(waiting: readonly FilterFieldOf<O>[]): (O | Option)[] {
  return [
    ...waiting.filter(isTyped).map((f) => ({ value: f.key, label: `${f.label}…` })),
    ...waiting.flatMap((f) =>
      f.kind === "one" || f.kind === "many"
        ? f.options.filter((o) => f.kind === "many" || o.value !== f.defaultValue).map((o) => ({ ...o, value: `${f.key}${BREAK}${o.value}`, group: f.label }))
        : [],
    ),
  ];
}
/** What a choice in that list stands for: a field to type in, or a field and its value. */
export function readWaiting(picked: string) {
  const at = picked.indexOf(BREAK);
  return at < 0 ? { key: picked, value: undefined } : { key: picked.slice(0, at), value: picked.slice(at + 1) };
}

/** The options with what is picked among them, so a value the list does not know can still be seen and taken back. */
export function withPicked<O extends Option>(field: Pick<Listed<O>, "options" | "load" | "chosen">, picked: readonly string[]): readonly (O | Option)[] {
  const isIn = (list: readonly Option[], value: string) => list.some((o) => o.value === value);
  const known = [...field.options, ...(field.chosen ?? []).filter((c) => !isIn(field.options, c.value))];
  // What a search found keeps its name in the Picker itself.
  if (field.load) return known;
  return [...known, ...picked.filter((value) => value !== "" && !isIn(known, value)).map((value) => ({ value, label: value }))];
}

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 });
const sameRange = (a: FilterRange, b: FilterRange) => a.min === b.min && a.max === b.max;

/** What a set field that is typed says after its label: "is over $5", "200 to 500 ms", "Up to 50". */
export function wordsOf(field: Field, value: FilterValue | undefined): string | undefined {
  if (value === undefined || !isSet(field, value)) return undefined;
  if (field.kind === "compare") {
    const { operator, value: against } = value as FilterComparison;
    const isNumber = field.input === "number" && Number.isFinite(Number(against));
    const words = field.options?.find((o) => o.value === against)?.label ?? (isNumber ? before(field.unit) + number.format(Number(against)) + after(field.unit) : against);
    return [field.operators.find((o) => o.value === operator)?.label, words].filter(Boolean).join(" ");
  }
  if (field.kind === "range") {
    const range = value as FilterRange;
    const preset = field.presets?.find((p) => sameRange(p, range));
    if (preset) return preset.label;
    const [min, max] = [range.min, range.max].map((n) => (n === undefined ? undefined : before(field.unit) + number.format(n)));
    if (min === undefined) return say("Up to {max}", { max: `${max}${after(field.unit)}` });
    return max === undefined ? say("{min} or more", { min: `${min}${after(field.unit)}` }) : say("{from} to {to}", { from: min, to: `${max}${after(field.unit)}` });
  }
  return String(value);
}
const before = (unit: Unit | undefined) => (unit?.side === "before" ? unit.text : "");
// A word stands a space from its number (500 ms), a sign does not (12%).
const after = (unit: Unit | undefined) => (unit?.side !== "after" ? "" : /^\p{L}/u.test(unit.text) ? ` ${unit.text}` : unit.text);

/** The range two boxes hold as written. An empty one has no end, and the lower number is always the start. */
export function rangeOf(from: string, to: string): FilterRange {
  const [a, b] = [from, to].map((text) => (text.trim() === "" || !Number.isFinite(Number(text)) ? undefined : Number(text)));
  const [min, max] = a !== undefined && b !== undefined && a > b ? [b, a] : [a, b];
  return { ...(min === undefined ? {} : { min }), ...(max === undefined ? {} : { max }) };
}
