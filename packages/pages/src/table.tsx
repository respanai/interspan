"use client";
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { flag } from "./flag";
import { Anchor } from "./link";
import { useRightClick, type MenuItem } from "./menu";
import { Picker } from "./picker";
import { ScrollThumb } from "./scroll-thumb";
import { chosenFrom, isFolding, linesOf, type TableGroup, type TableLine, type TableRowOf } from "./table-lines";
import { pressRow, stepRow } from "./table-press";
import { dragColumn, keyColumn, tellWidth } from "./table-resize";
import { Tooltip } from "./tooltip";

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
  /** The name is read out but not shown, over a column of buttons or marks that says what it is itself: "Actions". */
  hideName?: boolean;
  /** end for numbers, so their digits line up. */
  align?: "start" | "end";
  tone?: "primary" | "secondary";
  /** With narrow: never wraps, at any width (tokens, values). The table then sizes its columns by what they hold. */
  nowrap?: boolean;
  /** On a phone the column stands under the rest of its row, as wide as the table: the long words of a reference (a prop's
   * use), which a column of their own would break every few letters. */
  under?: boolean;
  /** A few words on what the column holds ("Price per million input tokens"), in a tooltip on its name. */
  hint?: string;
  /** On a phone the column stands under the first, quieter, in the same row, so the table fits the window; with six columns
   * or more, until the table is 720 wide. named: with the column's name before it, for a value that doesn't say what it is
   * alone ("Created Oct 23, 2026"). */
  fold?: boolean | "named";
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
  columns: TableColumn[];
  /** Cells in the columns' order. A row that does more is a TableRow, and `{ heading }` names the rows after it. */
  rows: (ReactNode[] | TableRow | TableGroup)[];
  caption?: string;
  label?: string;
  header?: boolean;
  paging?: TablePaging;
  pin?: "first" | "last";
  sort?: TableSort;
  onSort?: (sort: TableSort) => void;
  onResize?: (column: number, width: number | undefined) => void;
  selection?: TableSelection;
  footer?: ReactNode[];
  fill?: boolean;
  roomy?: boolean;
  state?: TableState;
  loading?: boolean;
}) {
  const id = useId();
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const body = useRef<HTMLTableSectionElement>(null);
  const isBlank = props.loading === true && (props.state !== undefined || props.rows.length === 0);
  const state = isBlank ? undefined : props.state;
  // A column keeps the number it was given, so a hidden one never moves the sort or the cells of the others.
  const shown = props.columns.flatMap((c, j) => (c.hidden ? [] : [{ c, j }]));
  const lead = shown[0]?.j ?? 0;
  const folded = shown.flatMap(({ c, j }) => (c.fold && j !== lead ? [j] : []));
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
  // The marks stand before the first cell's words: a box when rows are chosen, an arrow when any row unfolds.
  const hasArrows = lines.some((line) => line.kind === "row" && isFolding(line.row));
  const marks = (selection ? 1 : 0) + (hasArrows ? 1 : 0);

  const right = useRightClick((target) => {
    const over = target.closest<HTMLElement>("tr");
    const line = over?.parentElement === body.current ? rowOf(over?.dataset.key) : undefined;
    return over && line?.row?.menu ? { over, label: line.label, items: line.row.menu } : null;
  });
  const isLive = lines.some((line) => line.kind === "row" && line.row && (line.row.menu || line.row.href || line.row.onOpen || isFolding(line.row)));

  const nameOf = (c: TableColumn, j: number) => {
    if (!c.name) return <span className="interspan-visually-hidden">Actions</span>;
    if (props.header === false || c.hideName) return <span className="interspan-visually-hidden">{c.name}</span>;
    const onSort = c.sortable ? props.onSort : undefined;
    const direction = props.sort?.column === j ? props.sort.direction : undefined;
    const name = onSort ? (
      <button
        type="button"
        className="interspan-table-sort"
        data-hint={flag(c.hint !== undefined)}
        data-direction={direction}
        onClick={() => onSort(nextSort(c, j, direction))}
      >
        {c.name}
      </button>
    ) : c.hint !== undefined ? (
      // Focusable, so the hint opens from the keyboard too.
      <span data-hint="" tabIndex={0}>
        {c.name}
      </span>
    ) : (
      c.name
    );
    return c.hint !== undefined ? <Tooltip content={c.hint}>{name}</Tooltip> : name;
  };

  const rowLine = (line: Extract<TableLine<ReactNode, MenuItem>, { kind: "row" }>) => {
    const { row, cells } = line;
    const opens = row && (row.href !== undefined || row.onOpen !== undefined);
    const isChosen = row !== undefined && chosen.has(row.id);
    const first = props.roomy ? (
      <span className="interspan-table-name">
        <span>{cells[lead]}</span>
      </span>
    ) : (
      cells[lead]
    );
    const current = row?.current ? "true" : undefined;
    return (
      <tr
        key={line.key}
        data-key={line.key}
        data-press={flag(opens || isFolding(row))}
        data-selected={flag(isChosen)}
        data-current={flag(row?.current || (right.over !== undefined && right.over.dataset.key === line.key))}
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
            {j === lead && marks && row ? (
              <span className="interspan-table-lead">
                {selection && line.depth === 0 ? (
                  <Checkbox
                    name={`${id}-row`}
                    size="small"
                    label={`Select ${line.label}`}
                    hideLabel
                    checked={isChosen}
                    onChange={(on) => selection.onChange(on ? [...selection.selected, row.id] : selection.selected.filter((one) => one !== row.id))}
                  />
                ) : null}
                {isFolding(row) ? (
                  <button type="button" className="interspan-table-arrow" aria-label={line.label} aria-expanded={line.isOpen} onClick={() => turn(row, !line.isOpen)} />
                ) : hasArrows ? (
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
              <button type="button" className="interspan-table-open" aria-current={current} onClick={row.onOpen}>
                {first}
              </button>
            ) : (
              first
            )}
            {j === lead && folded.some((k) => isSaid(cells[k])) ? (
              <span className="interspan-table-folded">
                {folded.map((k) =>
                  isSaid(cells[k]) ? (
                    <span key={k}>
                      {props.columns[k]?.fold === "named" ? `${props.columns[k].name} ` : null}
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
  const style = {
    "--interspan-table-all": least(shown.map(({ c }) => c)),
    "--interspan-table-unfolded": least(shown.flatMap(({ c, j }) => (folded.includes(j) ? [] : [c]))),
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
          style={style}
        >
          {props.caption ? <caption>{props.caption}</caption> : null}
          <thead data-hidden={flag(props.header === false)}>
            <tr>
              {shown.map(({ c, j }) => (
                <th
                  key={j}
                  scope="col"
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
                        label="Select all"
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
                  {props.onResize && props.header !== false && j !== takesRest ? (
                    <span
                      className="interspan-table-edge"
                      role="separator"
                      aria-orientation="vertical"
                      aria-label={`Width of ${c.name || "Actions"}`}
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
                        Retry
                      </Button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ) : (
              lines.map((line) =>
                line.kind === "row" ? (
                  rowLine(line)
                ) : line.kind === "group" ? (
                  <tr key={line.key} data-group="">
                    <th scope="colgroup" colSpan={shown.length}>
                      <span className="interspan-table-group">
                        <span>{line.group.heading}</span>
                        {line.group.trail ? <span>{line.group.trail}</span> : null}
                      </span>
                    </th>
                  </tr>
                ) : (
                  <tr key={line.key} data-detail="" style={line.depth ? ({ "--interspan-table-depth": line.depth } as CSSProperties) : undefined}>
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
            {paging.range}
            {paging.size ? (
              <Picker
                kind="one"
                label="Rows on a page"
                hideLabel
                variant="plain"
                options={paging.size.options.map((size) => ({ value: String(size), label: `${size} rows` }))}
                value={String(paging.size.value)}
                onChange={(size) => paging.size?.onChange(Number(size))}
              />
            ) : null}
          </span>
          <span className="interspan-table-paging-steps">
            <Button size="small" variant="plain" disabled={!back} onClick={back}>
              {isByTime ? "Newer" : "Previous"}
            </Button>
            <Button size="small" variant="plain" disabled={!on} onClick={on}>
              {isByTime ? "Older" : "Next"}
            </Button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
