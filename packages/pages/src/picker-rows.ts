// What an open Picker lists, worked out from its options, what was typed and what a search found.
import { say } from "./words";

type Option<Icon> = { value: string; label: string; icon?: Icon; tag?: { tone: "neutral" | "success" | "attention" | "warning" | "error"; label: string }; note?: string; group?: string; count?: number };
export type PickerRow<Icon> = Omit<Option<Icon>, "value"> & {
  key: string;
  isSelected: boolean;
  /** all: every one of them. typed: the words as they stand. custom: a span of one's own. action: the step at the foot. */
  kind?: "all" | "typed" | "custom" | "action";
};

export function pickerRows<Icon>(list: {
  options: readonly Option<Icon>[];
  /** What a search found; null when there is none, and the options are searched here. */
  found: readonly Option<Icon>[] | null;
  words: string;
  picked: readonly string[];
  /** Its first row, which picks none: All models. */
  all?: string;
  allowTyped?: boolean;
  custom?: { isSelected: boolean };
  action?: { name: string; icon?: Icon };
}): PickerRow<Icon>[] {
  const typed = list.words.trim();
  const words = typed.toLowerCase();
  const rows: PickerRow<Icon>[] = [];
  if (list.all && !words) rows.push({ kind: "all", key: "", label: list.all, isSelected: list.picked.every((value) => value === "") });
  const has = (text: string | undefined) => text?.toLowerCase().includes(words);
  for (const { value, ...option } of list.found ?? list.options) {
    if (!list.found && words && !has(option.label) && !has(option.note) && !has(option.group)) continue;
    rows.push({ ...option, key: value, isSelected: list.picked.includes(value) });
  }
  if (list.allowTyped && typed && !rows.some((row) => row.key === typed)) rows.push({ kind: "typed", key: typed, label: say("Use “{typed}”", { typed }), isSelected: false });
  if (list.custom) rows.push({ kind: "custom", key: "custom", label: say("Custom"), isSelected: list.custom.isSelected });
  if (list.action) rows.push({ kind: "action", key: "action", label: list.action.name, icon: list.action.icon, isSelected: false });
  return rows;
}

/** The rows in the parts they are listed in: those next to each other under one name, each with its place among them all. `from`: the place of the first of these. */
export function pickerParts<Icon>(rows: readonly PickerRow<Icon>[], from = 0) {
  const parts: { name: string | undefined; rows: { row: PickerRow<Icon>; index: number }[] }[] = [];
  rows.forEach((row, i) => {
    const index = from + i;
    const part = parts.at(-1);
    if (part && part.name === row.group) part.rows.push({ row, index });
    else parts.push({ name: row.group, rows: [{ row, index }] });
  });
  return parts;
}

const short = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
/** How many there are of an option, in the room a list has: 940, 1.3K. */
export const countWords = (count: number) => short.format(count);

/** Several picked, on the closed picker: one is named, more are counted. */
export const manyWords = (names: readonly string[], noun?: string) => (names.length === 1 ? names.join() : noun === undefined ? countWords(names.length) : `${names.length} ${noun}`);
