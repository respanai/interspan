/** What a table's rows can be, whatever draws them (React or Solid), and the lines they make. */

import { flag } from "./flag";

type Opens =
  /** The page the row opens. The first cell's words are its link, and a press anywhere on the row follows it, so that cell holds no link of its own. */
  | { href: string; onOpen?: never }
  /** What a press on the row does: opens a panel, a dialog. The first cell's words are its button. */
  | { onOpen: () => void; href?: never }
  | { href?: never; onOpen?: never };

type Holds<Node, Menu> = (
  /** Rows under this one, in the same columns. */
  | { rows: TableRowOf<Node, Menu>[]; detail?: never }
  /** What shows under the row, across the table. */
  | { detail: Node; rows?: never }
) & {
  /** Give both to hold the open state yourself; leave both out and the table holds it. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export type TableRowOf<Node, Menu> = {
  /** Keeps the row apart from the others: its place in `selected`, and whether it is open. */
  id: string;
  cells: Node[];
  /** What the row is, read out for its box, its arrow and its menu. Left out, the first cell's words. */
  label?: string;
  /** What a right click on the row can do, or a long press, or Shift F10. A row's own Menu must offer the same. */
  menu?: Menu[];
  /** The row whose panel or dialog is open. */
  current?: boolean;
} & Opens &
  (Holds<Node, Menu> | { rows?: never; detail?: never; open?: never; onOpenChange?: never });

/** A name over the rows that follow it, up to the next one. */
export type TableGroup = { heading: string; trail?: string };

export type TableItem<Node, Menu> = Node[] | TableRowOf<Node, Menu> | TableGroup;

/** What the columns that show ask of the whole table, told on it so its styles never look through its cells: that costs a
    page every time its words change. `lead`: the first column takes what the narrow ones leave. `folds`: how wide the
    table is before its folding columns stand on their own. */
export function columnsTold(columns: { align?: string; narrow?: boolean; wide?: boolean; under?: boolean; fold?: boolean | "named" | "hidden" }[]) {
  const rest = columns.slice(1);
  const isTight = columns[6] !== undefined && !columns[6].narrow;
  return {
    "data-wide": flag(columns.some((c) => c.wide)),
    "data-under": flag(columns.some((c) => c.under)),
    "data-lead": flag(rest.every((c) => c.narrow || c.align === "end")),
    "data-folds": columns.length > 5 && rest.some((c) => c.fold) ? (isTight ? "960" : "768") : undefined,
  };
}

/** How many columns share a row's first line on a phone, where the folded ones step out and the ones under the rest take
    lines of their own. */
export const acrossOf = (columns: { under?: boolean; fold?: boolean | "named" | "hidden" }[], lead: number) =>
  Math.max(1, columns.filter((c, i) => !c.under && !(c.fold && i !== lead)).length);

/** One line of the body as it shows. */
export type TableLine<Node, Menu> =
  | { kind: "group"; key: string; group: TableGroup }
  | { kind: "row"; key: string; cells: Node[]; row?: TableRowOf<Node, Menu>; label: string; depth: number; isOpen: boolean }
  | { kind: "detail"; key: string; detail: Node; depth: number };

export const isFolding = (row: { rows?: unknown; detail?: unknown } | undefined) => row?.rows !== undefined || row?.detail !== undefined;

/** The lines that show, with the rows and details of what is open under the row that holds them. */
export function linesOf<Node, Menu>(items: TableItem<Node, Menu>[], isOpen: (row: TableRowOf<Node, Menu>) => boolean): TableLine<Node, Menu>[] {
  const lineOf = (item: TableItem<Node, Menu>, index: number, depth: number): TableLine<Node, Menu>[] => {
    if (Array.isArray(item)) return [{ kind: "row", key: `row ${index}`, cells: item, label: "", depth, isOpen: false }];
    if ("heading" in item) return [{ kind: "group", key: `group ${item.heading}`, group: item }];
    const first = item.cells[0];
    const open = isFolding(item) && isOpen(item);
    const line: TableLine<Node, Menu> = { kind: "row", key: item.id, cells: item.cells, row: item, label: item.label ?? (typeof first === "string" ? first : item.id), depth, isOpen: open };
    if (!open) return [line];
    if (item.rows) return [line, ...item.rows.flatMap((child, at) => lineOf(child, at, depth + 1))];
    return [line, { kind: "detail", key: `${item.id} detail`, detail: item.detail as Node, depth }];
  };
  return items.flatMap((item, index) => lineOf(item, index, 0));
}

/** The rows a box can choose: the table's own, not the ones inside them. */
export const chosenFrom = <Node, Menu>(items: TableItem<Node, Menu>[]) => items.flatMap((item) => (Array.isArray(item) || "heading" in item ? [] : [item.id]));
