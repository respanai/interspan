"use client";
import { memo, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { flag } from "./flag";
import { keysOf } from "./keys";
import { Anchor } from "./link";
import { useRightClick, type MenuItem } from "./menu";
import { adviseTable } from "./advice";
import { Picker } from "./picker";
import { ScrollThumb } from "./scroll-thumb";
import { acrossOf, chosenFrom, columnsTold, isFolding, linesOf, type TableGroup, type TableLine, type TableRowOf } from "./table-lines";
import { followCurrent, isOver, pressRow, stepRow } from "./table-press";
import { dragColumn, keyColumn, tellWidth } from "./table-resize";
import { Tooltip } from "./tooltip";
import { say } from "./words";
import { WordButton } from "./word-button";

/** Which rows are shown, "1–50 of 1,204", the steps to the pages either side, and how many rows a page holds. */
export type TablePaging = {
  range: string;
  /** How many rows a page holds, picked beside the range from `options`. */
  size?: { value: number; options: number[]; onChange: (size: number) => void };
} & (
  | { /** Rows in order of time. */ onNewer?: () => void; onOlder?: () => void; onPrevious?: never; onNext?: never }
  | { /** Rows in any other order. */ onPrevious?: () => void; onNext?: () => void; onNewer?: never; onOlder?: never }
);

/** A row that opens a page or a panel, unfolds, or answers a right click. A row of words and numbers is its cells alone. */
export type TableRow = TableRowOf<ReactNode, MenuItem>;
export type { TableGroup };

/** Boxes at the start of the rows, and one over them for all. Each row then needs an `id`. */
export type TableSelection = { selected: string[]; onChange: (ids: string[]) => void };

/** The column the rows are sorted by, counted from 0, and which way. */
export type TableSort = { column: number; direction: "ascending" | "descending" };

/** What the body says when there are no rows to show: none match, or they failed to load (with Retry when it can be tried again). */
export type TableState = { kind: "empty"; message: string } | { kind: "error"; message: string; retry?: () => void };

export type TableColumn = {
  /** Empty for a column of actions: it is read out as Actions. */
  name: string;
  /** The name is read out but not shown, over a column of buttons or marks that says what it is itself: "Actions". With an
   * icon, the icon stands for it, and a pointer or the keyboard on it brings the name up. */
  hideName?: boolean;
  /** A mark before the name: the person or the agent whose column it is. */
  icon?: ReactNode;
  /** end for numbers, so their digits line up. */
  align?: "start" | "end";
  tone?: "primary" | "secondary";
  /** With narrow: never wraps, at any width (tokens, values). The table then sizes its columns by what they hold. */
  nowrap?: boolean;
  /** On a phone the column stands under the rest of its row, as wide as the table: the long words of a reference (a prop's
   * use), which a column of their own would break every few letters, or a control that needs the width. */
  under?: boolean;
  /** A few words on what the column holds ("Price per million input tokens"), in a tooltip on its name. */
  hint?: string;
  /** On a phone the column stands under the first, quieter, in the same row, so the table fits the window; with six columns
   * or more, until the table is 720 wide. named: with the column's name before it, for a value that doesn't say what it is
   * alone ("Created Oct 23, 2026"). hidden: it steps out there, for a fact the row opens to. */
  fold?: boolean | "named" | "hidden";
  /** Its name is a button that sorts the rows by it, through the table's onSort. "descending" asks for the highest first, for
   * a column read to find the most (Cost, Length). */
  sortable?: boolean | "descending";
  /** Left out of the table. The rows still give its cell, so the page can turn columns on and off with a Menu. */
  hidden?: boolean;
  /** How wide the reader made it, in pixels, as onResize gave it. */
  width?: number;
} & (
  | {
      /** A mark or a few words: the column is 104 wide, and longer words wrap inside it. */
      narrow?: boolean;
      wide?: never;
    }
  | {
      /** The column takes what is left (a catalog's names); the other columns of words keep the first column's width. */
      wide?: boolean;
      narrow?: never;
    }
);

/** A cell worth a line of its own under the first: a dash holds an empty column open, and says nothing without one. */
const isSaid = (cell: ReactNode) => Boolean(cell) && cell !== "–";

/** The sort a column's name asks for when pressed: the other way on the sorted column, else the way the column starts. */
const nextSort = (column: TableColumn, j: number, sorted: TableSort["direction"] | undefined): TableSort => ({
  column: j,
  direction: sorted ? (sorted === "ascending" ? "descending" : "ascending") : column.sortable === "descending" ? "descending" : "ascending",
});

/** The columns that show, each with the number it was given, so a hidden one never moves the sort or the cells of the others. */
const shownOf = (columns: TableColumn[]) => columns.flatMap((c, j) => (c.hidden ? [] : [{ c, j }]));
const foldedOf = (shown: ReturnType<typeof shownOf>, lead: number) => shown.flatMap(({ c, j }) => (c.fold && c.fold !== "hidden" && j !== lead ? [j] : []));

/** Columns written in place are new each time the page draws, and mostly the same ones: the last are kept while nothing in them changed. */
function useSameColumns(columns: TableColumn[]) {
  const [kept, setKept] = useState(columns);
  const isSame = kept === columns || (kept.length === columns.length && kept.every((c, j) => {
    const other = columns[j] as TableColumn;
    const names = new Set([...Object.keys(c), ...Object.keys(other)]) as Set<keyof TableColumn>;
    return [...names].every((name) => c[name] === other[name]);
  }));
  if (!isSame) setKept(columns);
  return isSame ? kept : columns;
}

type RowLine = Extract<TableLine<ReactNode, MenuItem>, { kind: "row" }>;
/** What a row does, read when it is pressed, so a row that has not changed still does what the page last asked. */
type RowActs = { choose: (id: string, isOn: boolean) => void; turn: (id: string, isOpen: boolean) => void; open: (id: string) => void };
type RowProps = { line: RowLine; columns: TableColumn[]; name: string; isRoomy: boolean; hasBoxes: boolean; hasArrows: boolean; isChosen: boolean; isPointed: boolean; act: RefObject<RowActs | null> };

const isSameList = (a: readonly unknown[], b: readonly unknown[]) => a.length === b.length && a.every((one, i) => Object.is(one, b[i]));
/** Whether the row would be drawn as it is. What its presses do is left out: that is read when they happen. */
function isSameRow(a: RowProps, b: RowProps) {
  const [was, is] = [a.line, b.line];
  if (a.columns !== b.columns || a.isRoomy !== b.isRoomy || a.hasBoxes !== b.hasBoxes || a.hasArrows !== b.hasArrows || a.isChosen !== b.isChosen || a.isPointed !== b.isPointed) return false;
  if (was.key !== is.key || was.label !== is.label || was.depth !== is.depth || was.isOpen !== is.isOpen || !isSameList(was.cells, is.cells)) return false;
  const [old, now] = [was.row, is.row];
  return old === now || (old?.id === now?.id && old?.href === now?.href && old?.current === now?.current && !old?.onOpen === !now?.onOpen && isFolding(old) === isFolding(now));
}

/** Follows the row whose panel is open, from when that changes. A row open as the page loads moves nothing. */
function useCurrent(isCurrent: boolean) {
  const row = useRef<HTMLTableRowElement>(null);
  const was = useRef(isCurrent);
  useEffect(() => {
    if (isCurrent !== was.current && row.current) followCurrent(row.current, isCurrent);
    was.current = isCurrent;
  }, [isCurrent]);
  return row;
}

/** One row. It is drawn again only when something in it changed, so a tick or an open row in a table of a thousand draws one. */
const Row = memo(function Row(own: RowProps) {
  const { line, columns, isChosen } = own;
  const { row, cells } = line;
  const shown = shownOf(columns);
  const lead = shown[0]?.j ?? 0;
  const folded = foldedOf(shown, lead);
  const opens = row && (row.href !== undefined || row.onOpen !== undefined);
  const first = own.isRoomy ? (
    <span className="interspan-table-name">
      <span>{cells[lead]}</span>
    </span>
  ) : (
    cells[lead]
  );
  const current = row?.current ? "true" : undefined;
  const at = useCurrent(row?.current === true);
  return (
    <tr
      ref={at}
      data-key={line.key}
      data-long-press-area={flag(!!row?.menu)}
      data-press={flag(opens || isFolding(row))}
      data-selected={flag(isChosen)}
      data-current={flag(row?.current)}
      data-pointed={flag(own.isPointed)}
      data-open={flag(line.isOpen)}
      style={line.depth ? ({ "--interspan-table-depth": line.depth } as CSSProperties) : undefined}
    >
      {shown.map(({ c, j }) => (
        <td
          key={j}
          data-align={c.align ?? "start"}
          data-tone={c.tone ?? "primary"}
          data-nowrap={flag(c.nowrap)}
          data-narrow={flag(c.narrow)}
          data-under={flag(c.under)}
          data-fold={flag(c.fold && j !== lead)}
        >
          {j === lead && (own.hasBoxes || own.hasArrows) && row ? (
            <span className="interspan-table-lead">
              {own.hasBoxes && line.depth === 0 ? (
                <Checkbox
                  name={own.name}
                  size="small"
                  label={say("Select {label}", { label: line.label })}
                  hideLabel
                  checked={isChosen}
                  onChange={(on) => own.act.current?.choose(row.id, on)}
                />
              ) : null}
              {isFolding(row) ? (
                <button type="button" className="interspan-table-arrow" aria-label={line.label} aria-expanded={line.isOpen} onClick={() => own.act.current?.turn(row.id, !line.isOpen)} />
              ) : own.hasArrows ? (
                <span className="interspan-table-arrow" aria-hidden="true" />
              ) : null}
            </span>
          ) : null}
          {j !== lead ? (
            cells[j]
          ) : row?.href !== undefined ? (
            <Anchor className="interspan-table-open" href={row.href} aria-current={current}>
              {first}
            </Anchor>
          ) : row?.onOpen ? (
            <WordButton className="interspan-table-open" aria-current={current} onClick={() => own.act.current?.open(row.id)}>
              {first}
            </WordButton>
          ) : (
            first
          )}
          {j === lead && folded.some((k) => isSaid(cells[k])) ? (
            <span className="interspan-table-folded">
              {folded.map((k) =>
                isSaid(cells[k]) ? (
                  <span key={k}>
                    {columns[k]?.fold === "named" ? `${columns[k].name} ` : null}
                    {cells[k]}
                  </span>
                ) : null,
              )}
            </span>
          ) : null}
        </td>
      ))}
    </tr>
  );
}, isSameRow);

/**
 * Rows on hairlines. The columns decide the shape: each row gives one cell per column, in order.
 * caption: what the table holds, shown above it. Without one, give `label`, so a screen reader can name the table.
 * header: false hides the row of column names, for a list of names and scores. A screen reader still reads them.
 * paging: a long table shown a page at a time. Under it, on its own line, which rows these are and Newer and Older.
 * Leave out onNewer on the first page and onOlder on the last: that button is hidden and keeps its room.
 * pin: the column that stays in view while a table too wide for the window swipes sideways: first for the names, last for
 * the figure the rows add up to (Amount).
 * sort and onSort: the page sorts the rows. A sortable column's name calls onSort with the sort it asks for: the other way
 * on the sorted column, else ascending, or descending where the column says so. A mark beside the sorted column's name shows which way.
 * onResize: every column's edge can be dragged, but the wide one's (else the first's), which takes what is left. It is told
 * the column and its new width, or no width when Enter or a double press gives the column its own back.
 * selection: boxes at the start of the rows. The page keeps the ids and shows what can be done with them.
 * footer: the totals, one cell per column, under the rows.
 * fill: as tall as the room it is given and no taller. The rows scroll under the column names and over the totals.
 * roomy: rows of 52, and of 72 where the first cell holds a second line under its name (an owner under a project).
 * state: in place of the rows, one line that says why there are none, and Retry after a failure.
 * loading: rows are on their way. With rows, they go faint and keep their place; without, the body is blank at the
 * state line's height, so nothing jumps when the rows or the state arrive.
 */
export function Table(props: {
  /** The columns, in order. Each row gives one cell for each. */
  columns: TableColumn[];
  /** Cells in the columns' order. A row that does more is a TableRow, and `{ heading }` names the rows after it. */
  rows: (ReactNode[] | TableRow | TableGroup)[];
  /** What the table holds, shown above it. */
  caption?: string;
  /** What it is, in a few words. Read out where it is not shown. */
  label?: string;
  /** false hides the column names. They are still read out. */
  header?: boolean;
  /** Which rows these are, and the steps to the pages either side. */
  paging?: TablePaging;
  /** The column that stays in view while the table swipes sideways. */
  pin?: "first" | "last";
  /** The column the rows are sorted by, and which way. */
  sort?: TableSort;
  /** Runs with the sort a pressed column name asks for. The page sorts the rows. */
  onSort?: (sort: TableSort) => void;
  /** Runs with a column and its new width, or no width to give it its own back. Every edge can then be dragged. */
  onResize?: (column: number, width: number | undefined) => void;
  /** Boxes at the start of the rows. The page keeps the ids. */
  selection?: TableSelection;
  /** The totals, one cell for each column. */
  footer?: ReactNode[];
  /** As tall as its room. The rows scroll between the names and the totals. */
  fill?: boolean;
  /** Taller rows, for a first cell of two lines. */
  roomy?: boolean;
  /** Why there are no rows, shown in their place. */
  state?: TableState;
  /** The rows are on their way. Those there go faint and keep their place. */
  loading?: boolean;
}) {
  const id = useId();
  useEffect(() => adviseTable(props));
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const body = useRef<HTMLTableSectionElement>(null);
  const isBlank = props.loading === true && (props.state !== undefined || props.rows.length === 0);
  const state = isBlank ? undefined : props.state;
  const columns = useSameColumns(props.columns);
  const shown = shownOf(columns);
  const lead = shown[0]?.j ?? 0;
  const folded = foldedOf(shown, lead);
  const takesRest = shown.find(({ c }) => c.wide)?.j ?? lead;
  const lines = linesOf(props.rows, (row) => row.open ?? opened[row.id] ?? false);
  const rowOf = (key: string | undefined) => lines.find((line): line is Extract<typeof line, { kind: "row" }> => line.kind === "row" && line.key === key);
  const turn = (row: TableRow, isOpen: boolean) => {
    if (row.open === undefined) setOpened((now) => ({ ...now, [row.id]: isOpen }));
    row.onOpenChange?.(isOpen);
  };

  const { selection } = props;
  const chosen = new Set(selection?.selected);
  const ids = selection ? chosenFrom(props.rows) : [];
  const count = ids.filter((one) => chosen.has(one)).length;
  const act = useRef<RowActs>(null);
  useLayoutEffect(() => {
    act.current = {
      choose: (one, isOn) => selection?.onChange(isOn ? [...selection.selected, one] : selection.selected.filter((other) => other !== one)),
      turn: (one, isOpen) => {
        const row = rowOf(one)?.row;
        if (row) turn(row, isOpen);
      },
      open: (one) => rowOf(one)?.row?.onOpen?.(),
    };
  });
  const keys = keysOf(lines.map((line) => line.key));
  // The marks stand before the first cell's words: a box when rows are chosen, an arrow when any row unfolds.
  const hasArrows = lines.some((line) => line.kind === "row" && isFolding(line.row));
  const marks = (selection ? 1 : 0) + (hasArrows ? 1 : 0);

  const right = useRightClick((target) => {
    const over = target.closest<HTMLElement>("tr");
    const line = body.current && over?.parentElement === body.current && !isOver(target, body.current) ? rowOf(over?.dataset.key) : undefined;
    return over && line?.row?.menu ? { over, label: line.label, title: line.label, items: line.row.menu } : null;
  });
  const isLive = lines.some((line) => line.kind === "row" && line.row && (line.row.menu || line.row.href || line.row.onOpen || isFolding(line.row)));

  const nameOf = (c: TableColumn, j: number) => {
    if (!c.name) return <span className="interspan-visually-hidden">{say("Actions")}</span>;
    const isMark = c.hideName === true && c.icon !== undefined;
    if (props.header === false || (c.hideName && !isMark)) return <span className="interspan-visually-hidden">{c.name}</span>;
    const hint = c.hint ?? (isMark ? c.name : undefined);
    const words = isMark ? <>{c.icon}<span className="interspan-visually-hidden">{c.name}</span></> : c.name;
    const onSort = c.sortable ? props.onSort : undefined;
    const direction = props.sort?.column === j ? props.sort.direction : undefined;
    const name = onSort ? (
      <button
        type="button"
        className="interspan-table-sort"
        data-hint={flag(hint !== undefined)}
        data-direction={direction}
        onClick={() => onSort(nextSort(c, j, direction))}
      >
        {words}
      </button>
    ) : hint !== undefined ? (
      // Focusable, so the hint opens from the keyboard too.
      <button type="button" data-hint="">
        {words}
      </button>
    ) : (
      words
    );
    const said = hint !== undefined ? <Tooltip content={hint}>{name}</Tooltip> : name;
    return c.icon ? <span className="interspan-table-mark">{isMark ? null : c.icon}{said}</span> : said;
  };

  const { paging } = props;
  const isByTime = paging ? "onNewer" in paging || "onOlder" in paging || !("onPrevious" in paging || "onNext" in paging) : true;
  const back = isByTime ? paging?.onNewer : paging?.onPrevious;
  const on = isByTime ? paging?.onOlder : paging?.onNext;
  const sized = shown.filter(({ c }) => c.width !== undefined);
  const isSizing = props.onResize !== undefined || sized.length > 0;
  // Columns the reader made wide push the table past its room, so it swipes, before they squeeze the others to nothing.
  const room = sized.length ? `calc(${sized.reduce((sum, { c }) => sum + (c.width ?? 0), 0)}px + ${shown.length - sized.length} * var(--interspan-space-104))` : undefined;
  // Columns set by rule keep at least this between them, counted with the folded ones and without.
  const least = (columns: TableColumn[]) => {
    const set = columns.filter((c) => c.narrow || c.align === "end").length;
    return `calc(${columns.length - set} * var(--interspan-space-104) + ${set} * (var(--interspan-space-24) + 8em))`;
  };
  const hasEdge = (j: number) => props.onResize !== undefined && props.header !== false && j !== takesRest;
  const style = {
    "--interspan-table-all": least(shown.map(({ c }) => c)),
    "--interspan-table-unfolded": least(shown.flatMap(({ c, j }) => (c.fold && j !== lead ? [] : [c]))),
    "--interspan-table-across": acrossOf(shown.map(({ c }) => c), shown.findIndex(({ j }) => j === lead)),
    minWidth: room,
  } as CSSProperties;
  return (
    <div className="interspan-table-frame" data-pin={props.pin} data-fill={flag(props.fill)} data-marks={marks || undefined}>
      <div className="interspan-table-wrap interspan-scroll" data-axis={props.fill ? "both" : "x"}>
        <table
          className="interspan-table"
          aria-label={props.caption ? undefined : props.label}
          aria-busy={props.loading || undefined}
          data-sized={flag(sized.length > 0)}
          data-roomy={flag(props.roomy)}
          {...columnsTold(shown.map(({ c }) => c))}
          style={style}
        >
          {props.caption ? <caption>{props.caption}</caption> : null}
          <thead data-hidden={flag(props.header === false)}>
            <tr>
              {shown.map(({ c, j }) => (
                <th
                  key={j}
                  scope="col"
                  // The column's name alone: a screen reader reads it over every cell, without the box or the edge beside it.
                  aria-label={hasEdge(j) || (j === lead && selection) ? c.name || say("Actions") : undefined}
                  data-align={c.align ?? "start"}
                  data-narrow={flag(c.narrow)}
                  data-wide={flag(c.wide)}
                  data-under={flag(c.under)}
                  data-nowrap={flag(c.nowrap)}
                  data-fold={flag(c.fold && j !== lead)}
                  data-rest={flag(isSizing && j === takesRest)}
                  aria-sort={c.sortable && props.onSort && props.header !== false && props.sort?.column === j ? props.sort.direction : undefined}
                  style={c.width === undefined ? undefined : { width: `${c.width}px` }}
                >
                  {j === lead && selection ? (
                    <span className="interspan-table-lead">
                      <Checkbox
                        name={`${id}-all`}
                        size="small"
                        label={say("Select all")}
                        hideLabel
                        disabled={ids.length === 0}
                        checked={count === 0 ? false : count === ids.length ? true : "mixed"}
                        // Rows on other pages stay as they are.
                        onChange={(isOn) => selection.onChange([...selection.selected.filter((one) => !ids.includes(one)), ...(isOn ? ids : [])])}
                      />
                      {hasArrows ? <span className="interspan-table-arrow" aria-hidden="true" /> : null}
                    </span>
                  ) : null}
                  {nameOf(c, j)}
                  {hasEdge(j) ? (
                    <span
                      className="interspan-table-edge"
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={say("Width of {name}", { name: c.name || say("Actions") })}
                      ref={tellWidth}
                      tabIndex={0}
                      onPointerDown={(e) => dragColumn(e.nativeEvent, e.currentTarget, (width) => props.onResize?.(j, width))}
                      onKeyDown={(e) => keyColumn(e.nativeEvent, e.currentTarget, (width) => props.onResize?.(j, width))}
                      onDoubleClick={() => props.onResize?.(j, undefined)}
                    />
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody
            ref={body}
            {...(isLive
              ? {
                  ...right.listeners,
                  onClick: (e) => pressRow(e.nativeEvent, e.currentTarget),
                  onAuxClick: (e) => pressRow(e.nativeEvent, e.currentTarget),
                  onKeyDown: (e) => {
                    right.listeners.onKeyDown(e);
                    stepRow(e.nativeEvent, e.currentTarget);
                  },
                }
              : undefined)}
          >
            {isBlank || state ? (
              <tr>
                <td colSpan={shown.length} data-state={state?.kind ?? "loading"}>
                  <div className="interspan-table-state">
                    {state ? <span>{state.message}</span> : null}
                    {state?.kind === "error" && state.retry ? (
                      <Button size="small" variant="plain" onClick={state.retry}>
                        {say("Retry")}
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ) : (
              lines.map((line, i) =>
                line.kind === "row" ? (
                  <Row
                    key={keys[i]}
                    line={line}
                    columns={columns}
                    name={`${id}-row`}
                    isRoomy={props.roomy === true}
                    hasBoxes={selection !== undefined}
                    hasArrows={hasArrows}
                    isChosen={line.row !== undefined && chosen.has(line.row.id)}
                    isPointed={right.over !== undefined && right.over.dataset.key === line.key}
                    act={act}
                  />
                ) : line.kind === "group" ? (
                  <tr key={keys[i]} data-group="">
                    <th scope="colgroup" colSpan={shown.length}>
                      <span className="interspan-table-group">
                        <span>{line.group.heading}</span>
                        {line.group.trail ? <span>{line.group.trail}</span> : null}
                      </span>
                    </th>
                  </tr>
                ) : (
                  <tr key={keys[i]} data-detail="" style={line.depth ? ({ "--interspan-table-depth": line.depth } as CSSProperties) : undefined}>
                    <td colSpan={shown.length}>
                      <div className="interspan-table-detail interspan-sized" data-size="small">{line.detail}</div>
                    </td>
                  </tr>
                ),
              )
            )}
          </tbody>
          {props.footer && !state && !isBlank ? (
            <tfoot>
              <tr>
                {shown.map(({ c, j }) => (
                  <td key={j} data-align={c.align ?? "start"} data-nowrap={flag(c.nowrap)} data-narrow={flag(c.narrow)} data-under={flag(c.under)} data-fold={flag(c.fold && j !== lead)}>
                    {props.footer?.[j]}
                  </td>
                ))}
              </tr>
            </tfoot>
          ) : null}
        </table>
      </div>
      <ScrollThumb axis="x" />
      {props.fill ? <ScrollThumb axis="y" /> : null}
      {right.list}
      {paging ? (
        <div className="interspan-table-paging">
          <span className="interspan-table-paging-range">
            <span className="interspan-table-paging-words">{paging.range}</span>
            {paging.size ? (
              <Picker
                kind="one"
                label={say("Rows on a page")}
                hideLabel
                variant="plain"
                options={paging.size.options.map((size) => ({ value: String(size), label: say("{size} rows", { size }) }))}
                value={String(paging.size.value)}
                onChange={(size) => paging.size?.onChange(Number(size))}
              />
            ) : null}
          </span>
          <span className="interspan-table-paging-steps">
            <Button size="small" variant="plain" disabled={!back} onClick={back}>
              {isByTime ? say("Newer") : say("Previous")}
            </Button>
            <Button size="small" variant="plain" disabled={!on} onClick={on}>
              {isByTime ? say("Older") : say("Next")}
            </Button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
