// What an open Picker lists, worked out from its options, what was typed and what a search found.

type Option<Icon> = { value: string; label: string; icon?: Icon; note?: string; group?: string };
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
  /** kind many: its first row, which picks none. */
  all?: string;
  allowTyped?: boolean;
  custom?: { isSelected: boolean };
  action?: { name: string; icon?: Icon };
}): PickerRow<Icon>[] {
  const typed = list.words.trim();
  const words = typed.toLowerCase();
  const rows: PickerRow<Icon>[] = [];
  if (list.all && !words) rows.push({ kind: "all", key: "", label: list.all, isSelected: list.picked.length === 0 });
  const has = (text: string | undefined) => text?.toLowerCase().includes(words);
  for (const { value, ...option } of list.found ?? list.options) {
    if (!list.found && words && !has(option.label) && !has(option.note)) continue;
    rows.push({ ...option, key: value, isSelected: list.picked.includes(value) });
  }
  if (list.allowTyped && typed && !rows.some((row) => row.key === typed)) rows.push({ kind: "typed", key: typed, label: `Use “${typed}”`, isSelected: false });
  if (list.custom) rows.push({ kind: "custom", key: "custom", label: "Custom", isSelected: list.custom.isSelected });
  if (list.action) rows.push({ kind: "action", key: "action", label: list.action.name, icon: list.action.icon, isSelected: false });
  return rows;
}

/** The rows in the parts they are listed in: those next to each other under one name, each with its place among them all. */
export function pickerParts<Icon>(rows: readonly PickerRow<Icon>[]) {
  const parts: { name: string | undefined; rows: { row: PickerRow<Icon>; index: number }[] }[] = [];
  rows.forEach((row, index) => {
    const part = parts.at(-1);
    if (part && part.name === row.group) part.rows.push({ row, index });
    else parts.push({ name: row.group, rows: [{ row, index }] });
  });
  return parts;
}
