import { createEffect, createMemo, createSignal, createUniqueId, For, onCleanup, Match, onMount, Show, Switch, type JSX } from "solid-js";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { flag } from "./flag";
import { Keyed, lasting } from "./keyed";
import { Anchor } from "./link";
import { createRightClick, type MenuItem } from "./menu";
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

/** A row that opens a page or a panel, unfolds, or answers a right click. A row of words and numbers is its cells alone.
 * A `detail` given as a function, `() => <Form … />`, is drawn once, so what is typed in it stays when the rows are given again. */
export type TableRow = TableRowOf<JSX.Element, MenuItem>;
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
  icon?: JSX.Element;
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
const isSaid = (cell: JSX.Element) => Boolean(cell) && cell !== "–";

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
  /** The columns, in order. Each row gives one cell for each. */
  columns: TableColumn[];
  /** Cells in the columns' order. A row that does more is a TableRow, and `{ heading }` names the rows after it. */
  rows: (JSX.Element[] | TableRow | TableGroup)[];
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
  footer?: JSX.Element[];
  /** As tall as its room. The rows scroll between the names and the totals. */
  fill?: boolean;
  /** Taller rows, for a first cell of two lines. */
  roomy?: boolean;
  /** Why there are no rows, shown in their place. */
  state?: TableState;
  /** The rows are on their way. Those there go faint and keep their place. */
  loading?: boolean;
}) {
  const id = createUniqueId();
  createEffect(() => adviseTable(props));
  const [opened, setOpened] = createSignal<Record<string, boolean>>({});
  let body: HTMLTableSectionElement | undefined;
  let wrap: HTMLDivElement | undefined;
  // An element stands in one place at a time, so a folded cell's words move to the first column and back, as table.css folds
  // the column: on a phone, and with six columns or more until the table has the room columnsTold asks for.
  // It leaves one place before it is put in the other: Solid clears a place by its element, wherever that stands by then.
  const [place, setPlace] = createSignal<"cell" | "none" | "folded">("cell");
  let wanted: "cell" | "folded" = "cell";
  const move = () => {
    if (place() === wanted) return;
    setPlace("none");
    setPlace(wanted);
  };
  onMount(() => {
    if (!wrap || !props.columns.some((c) => c.fold)) return;
    const phone = window.matchMedia("(max-width: 639px)");
    let width = Infinity;
    const read = () => {
      const isFolded = phone.matches || width <= (Number(told()["data-folds"] ?? 0) / 16) * parseFloat(getComputedStyle(document.documentElement).fontSize);
      wanted = isFolded ? "folded" : "cell";
      // On its own, so each of the two steps is drawn: within an effect Solid would draw only the last.
      queueMicrotask(move);
    };
    const room = new ResizeObserver(([entry]) => {
      width = entry?.contentRect.width ?? width;
      read();
    });
    read();
    room.observe(wrap);
    phone.addEventListener("change", read);
    onCleanup(() => {
      room.disconnect();
      phone.removeEventListener("change", read);
    });
  });
  // A column keeps the number it was given, so a hidden one never moves the sort or the cells of the others.
  // Kept by number, so a column that changes changes only itself and its edge keeps focus.
  const columns = createMemo(() => props.columns);
  const shown = createMemo(() => columns().flatMap((c, j) => (c.hidden ? [] : [j])));
  const at = (j: number) => columns()[j] as TableColumn;
  const lead = () => shown()[0] ?? 0;
  const told = createMemo(() => columnsTold(shown().map(at)));
  // Rows given in place are made anew each time they are read, so they are read once.
  const rows = createMemo(() => props.rows);
  const canFold = (j: number) => Boolean(at(j).fold) && j !== lead();
  const folded = () => (place() === "folded" ? shown().filter((j) => canFold(j) && at(j).fold !== "hidden") : []);
  const takesRest = () => shown().find((j) => at(j).wide) ?? lead();
  const isOpen = (row: TableRow) => row.open ?? opened()[row.id] ?? false;
  const kept = keeping();
  const lines = createMemo(() => kept(linesOf(rows(), isOpen)));
  const turn = (row: TableRow, open: boolean) => {
    if (row.open === undefined) setOpened((now) => ({ ...now, [row.id]: open }));
    row.onOpenChange?.(open);
  };

  const chosen = createMemo(() => new Set(props.selection?.selected));
  const ids = () => (props.selection ? chosenFrom(rows()) : []);
  const count = () => ids().filter((one) => chosen().has(one)).length;
  // The marks stand before the first cell's words: a box when rows are chosen, an arrow when any row unfolds.
  const hasArrows = createMemo(() => lines().some((line) => line.kind === "row" && isFolding(line.row)));
  const marks = () => (props.selection ? 1 : 0) + (hasArrows() ? 1 : 0);

  const right = createRightClick((target) => {
    const over = target.closest<HTMLElement>("tr");
    const line = body && over?.parentElement === body && !isOver(target, body) ? lines().find((one) => one.kind === "row" && one.key === over?.dataset.key) : undefined;
    return over && line?.kind === "row" && line.row?.menu ? { over, label: line.label, title: line.label, items: line.row.menu } : null;
  });

  const isBlank = () => props.loading === true && (props.state !== undefined || rows().length === 0);
  const state = () => (isBlank() ? undefined : props.state);
  const directionOf = (j: number) => (props.sort?.column === j ? props.sort.direction : undefined);
  const isSortable = (c: TableColumn) => Boolean(c.sortable) && props.onSort !== undefined;
  const retry = () => {
    const s = state();
    return s?.kind === "error" ? s.retry : undefined;
  };
  const nameOf = (j: number) => {
    const isMark = () => at(j).hideName === true && at(j).icon !== undefined;
    const hint = () => at(j).hint ?? (isMark() ? at(j).name : undefined);
    const words = () => <Show when={isMark()} fallback={at(j).name}>{at(j).icon}<span class="interspan-visually-hidden">{at(j).name}</span></Show>;
    const name = () =>
      isSortable(at(j)) ? (
        <button
          type="button"
          class="interspan-table-sort"
          data-hint={flag(hint() !== undefined)}
          data-direction={directionOf(j)}
          onClick={() => props.onSort?.(nextSort(at(j), j, directionOf(j)))}
        >
          {words()}
        </button>
      ) : hint() !== undefined ? (
        // Focusable, so the hint opens from the keyboard too.
        <button type="button" data-hint="">
          {words()}
        </button>
      ) : (
        words()
      );
    const said = () => (
      <Show when={hint()} fallback={name()}>
        {(said) => <Tooltip content={said()}>{name()}</Tooltip>}
      </Show>
    );
    return (
      <Show when={at(j).name && (!at(j).hideName || isMark()) && props.header !== false} fallback={<span class="interspan-visually-hidden">{at(j).name || say("Actions")}</span>}>
        <Show when={at(j).icon} fallback={said()}>
          <span class="interspan-table-mark">{isMark() ? null : at(j).icon}{said()}</span>
        </Show>
      </Show>
    );
  };

  const RowLine = (own: { line: Extract<Line, { kind: "row" }> }) => {
    const row = () => own.line.row;
    const cells = () => own.line.cells;
    const label = () => own.line.label;
    const depth = () => own.line.depth;
    const opens = () => row()?.href !== undefined || row()?.onOpen !== undefined;
    const isRowOpen = () => {
      const one = row();
      return one !== undefined && isFolding(one) && isOpen(one);
    };
    const first = (j: number) =>
      j === lead() && props.roomy ? (
        <span class="interspan-table-name">
          <span>{cells()[j]}</span>
        </span>
      ) : (
        cells()[j]
      );
    const isChosen = () => chosen().has(row()?.id ?? "");
    const current = () => (row()?.current ? "true" : undefined);
    let line!: HTMLTableRowElement;
    // The row that becomes the open one comes into view, as when the panel beside the table steps past the last one on screen.
    let wasCurrent = row()?.current === true;
    createEffect(() => {
      const isCurrent = row()?.current === true;
      if (isCurrent !== wasCurrent) followCurrent(line, isCurrent);
      wasCurrent = isCurrent;
    });
    return (
      <tr
        ref={line}
        data-key={own.line.key}
        data-long-press-area={flag(!!row()?.menu)}
        data-press={flag(opens() || isFolding(row()))}
        data-selected={flag(isChosen())}
        data-current={flag(row()?.current)}
        data-pointed={flag(right.over()?.dataset.key === own.line.key)}
        data-open={flag(isRowOpen())}
        style={{ "--interspan-table-depth": depth() || undefined }}
      >
        <For each={shown()}>
          {(j) => (
            <td
              data-align={at(j).align ?? "start"}
              data-tone={at(j).tone ?? "primary"}
              data-nowrap={flag(at(j).nowrap)}
              data-narrow={flag(at(j).narrow)}
              data-under={flag(at(j).under)}
              data-fold={flag(at(j).fold && j !== lead())}
            >
              <Show when={j === lead() && marks() > 0 && row()}>
                <span class="interspan-table-lead">
                  <Show when={depth() === 0 && props.selection}>
                    {(selection) => (
                      <Checkbox
                        name={`${id}-row`}
                        size="small"
                        label={say("Select {label}", { label: label() })}
                        hideLabel
                        checked={isChosen()}
                        onChange={(on) => {
                          const one = row()?.id;
                          if (one !== undefined) selection().onChange(on ? [...selection().selected, one] : selection().selected.filter((other) => other !== one));
                        }}
                      />
                    )}
                  </Show>
                  <Show when={hasArrows()}>
                    <Show when={isFolding(row())} fallback={<span class="interspan-table-arrow" aria-hidden="true" />}>
                      <button type="button" class="interspan-table-arrow" aria-label={label()} aria-expanded={isRowOpen()} onClick={() => {
                        const one = row();
                        if (one) turn(one, !isOpen(one));
                      }} />
                    </Show>
                  </Show>
                </span>
              </Show>
              <Show when={place() === "cell" || !canFold(j)}>
                <Show when={j === lead() && opens()} fallback={first(j)}>
                  {row()?.href !== undefined ? (
                    <Anchor class="interspan-table-open" href={row()?.href ?? ""} aria-current={current()}>
                      {first(j)}
                    </Anchor>
                  ) : (
                    <WordButton class="interspan-table-open" aria-current={current()} onClick={() => row()?.onOpen?.()}>
                      {first(j)}
                    </WordButton>
                  )}
                </Show>
              </Show>
              <Show when={j === lead() && folded().some((k) => isSaid(cells()[k]))}>
                <span class="interspan-table-folded">
                  <For each={folded().filter((k) => isSaid(cells()[k]))}>{(k) => (
                      <span>
                        {at(k).fold === "named" ? `${at(k).name} ` : null}
                        {cells()[k]}
                      </span>
                    )}</For>
                </span>
              </Show>
            </td>
          )}
        </For>
      </tr>
    );
  };

  const isByTime = () => {
    const paging = props.paging;
    return !paging || "onNewer" in paging || "onOlder" in paging || !("onPrevious" in paging || "onNext" in paging);
  };
  const back = () => (isByTime() ? props.paging?.onNewer : props.paging?.onPrevious);
  const on = () => (isByTime() ? props.paging?.onOlder : props.paging?.onNext);
  // Columns the reader made wide push the table past its room, so it swipes, before they squeeze the others to nothing.
  const sized = () => shown().filter((j) => at(j).width !== undefined);
  const hasEdge = (j: number) => props.onResize !== undefined && props.header !== false && j !== takesRest();
  const isSizing = () => props.onResize !== undefined || sized().length > 0;
  const room = () => (sized().length ? `calc(${sized().reduce((sum, j) => sum + (at(j).width ?? 0), 0)}px + ${shown().length - sized().length} * var(--interspan-space-104))` : undefined);
  // Columns set by rule keep at least this between them, counted with the folded ones and without.
  const least = (columns: number[]) => {
    const set = columns.filter((j) => at(j).narrow || at(j).align === "end").length;
    return `calc(${columns.length - set} * var(--interspan-space-104) + ${set} * (var(--interspan-space-24) + 8em))`;
  };
  return (
    <div class="interspan-table-frame" data-pin={props.pin} data-fill={flag(props.fill)} data-marks={marks() || undefined}>
      <div ref={wrap} class="interspan-table-wrap interspan-scroll" data-axis={props.fill ? "both" : "x"}>
        <table class="interspan-table" aria-label={props.caption ? undefined : props.label} aria-busy={props.loading || undefined} data-sized={flag(sized().length > 0)} data-roomy={flag(props.roomy)} {...told()} style={{
            "--interspan-table-all": least(shown()),
            "--interspan-table-unfolded": least(shown().filter((j) => !at(j).fold || j === lead())),
            "--interspan-table-across": acrossOf(shown().map(at), shown().indexOf(lead())),
            "min-width": room(),
          }}>
          <Show when={props.caption}>
            <caption>{props.caption}</caption>
          </Show>
          <thead data-hidden={flag(props.header === false)}>
            <tr>
              <For each={shown()}>
                {(j) => (
                  <th
                    scope="col"
                    // The column's name alone: a screen reader reads it over every cell, without the box or the edge beside it.
                    aria-label={hasEdge(j) || (j === lead() && props.selection) ? at(j).name || say("Actions") : undefined}
                    data-align={at(j).align ?? "start"}
                    data-narrow={flag(at(j).narrow)}
                    data-wide={flag(at(j).wide)}
                    data-under={flag(at(j).under)}
                    data-nowrap={flag(at(j).nowrap)}
                    data-fold={flag(at(j).fold && j !== lead())}
                    data-rest={flag(isSizing() && j === takesRest())}
                    aria-sort={isSortable(at(j)) && props.header !== false ? directionOf(j) : undefined}
                    style={{ width: at(j).width === undefined ? undefined : `${at(j).width}px` }}
                  >
                    <Show when={j === lead() && props.selection}>
                      {(selection) => (
                        <span class="interspan-table-lead">
                          <Checkbox
                            name={`${id}-all`}
                            size="small"
                            label={say("Select all")}
                            hideLabel
                            disabled={ids().length === 0}
                            checked={count() === 0 ? false : count() === ids().length ? true : "mixed"}
                            // Rows on other pages stay as they are.
                            onChange={(isOn) => selection().onChange([...selection().selected.filter((one) => !ids().includes(one)), ...(isOn ? ids() : [])])}
                          />
                          <Show when={hasArrows()}>
                            <span class="interspan-table-arrow" aria-hidden="true" />
                          </Show>
                        </span>
                      )}
                    </Show>
                    {nameOf(j)}
                    <Show when={hasEdge(j)}>
                      <span
                        class="interspan-table-edge"
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={say("Width of {name}", { name: at(j).name || say("Actions") })}
                        ref={(edge) => onMount(() => onCleanup(tellWidth(edge)))}
                        tabIndex={0}
                        onPointerDown={(e) => dragColumn(e, e.currentTarget, (width) => props.onResize?.(j, width))}
                        onKeyDown={(e) => keyColumn(e, e.currentTarget, (width) => props.onResize?.(j, width))}
                        onDblClick={() => props.onResize?.(j, undefined)}
                      />
                    </Show>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody
            ref={(el) => (body = el)}
            {...right.listeners}
            onClick={(e) => pressRow(e, e.currentTarget)}
            on:auxclick={(e) => pressRow(e, e.currentTarget)}
            onKeyDown={(e) => {
              right.listeners.onKeyDown(e);
              stepRow(e, e.currentTarget);
            }}
          >
            <Show
              when={!isBlank() && !state()}
              fallback={
                <tr>
                  <td colSpan={shown().length} data-state={state()?.kind ?? "loading"}>
                    <div class="interspan-table-state">
                      <Show when={state()}>{(s) => <span>{s().message}</span>}</Show>
                      <Show when={retry()}>
                        {(onRetry) => (
                          <Button size="small" variant="plain" onClick={() => onRetry()()}>
                            {say("Retry")}
                          </Button>
                        )}
                      </Show>
                    </div>
                  </td>
                </tr>
              }
            >
              <Keyed each={lines()} by={(line) => `${line.kind} ${line.key}`}>
                {(line) => (
                  <Switch>
                    <Match when={line().kind === "row"}>
                      <RowLine line={line() as Extract<Line, { kind: "row" }>} />
                    </Match>
                    <Match when={line().kind === "group"}>
                      <tr data-group="">
                        <th scope="colgroup" colSpan={shown().length}>
                          <GroupLine group={(line() as Extract<Line, { kind: "group" }>).group} />
                        </th>
                      </tr>
                    </Match>
                    <Match when={line().kind === "detail"}>
                      <DetailLine line={line() as Extract<Line, { kind: "detail" }>} columns={shown().length} />
                    </Match>
                  </Switch>
                )}
              </Keyed>
            </Show>
          </tbody>
          <Show when={!state() && !isBlank() && props.footer}>
            {(footer) => (
              <tfoot>
                <tr>
                  <For each={shown()}>
                    {(j) => (
                      <td data-align={at(j).align ?? "start"} data-nowrap={flag(at(j).nowrap)} data-narrow={flag(at(j).narrow)} data-under={flag(at(j).under)} data-fold={flag(at(j).fold && j !== lead())}>
                        {footer()[j]}
                      </td>
                    )}
                  </For>
                </tr>
              </tfoot>
            )}
          </Show>
        </table>
      </div>
      <ScrollThumb axis="x" />
      <Show when={props.fill}>
        <ScrollThumb axis="y" />
      </Show>
      <right.List />
      <Show when={props.paging}>
        {(paging) => (
          <div class="interspan-table-paging">
            <span class="interspan-table-paging-range">
              <span class="interspan-table-paging-words">{paging().range}</span>
              <Show when={paging().size}>
                {(size) => (
                  <Picker
                    kind="one"
                    label={say("Rows on a page")}
                    hideLabel
                    variant="plain"
                    options={size().options.map((one) => ({ value: String(one), label: say("{size} rows", { size: one }) }))}
                    value={String(size().value)}
                    onChange={(one) => size().onChange(Number(one))}
                  />
                )}
              </Show>
            </span>
            <span class="interspan-table-paging-steps">
              <Button size="small" variant="plain" disabled={!back()} onClick={() => back()?.()}>
                {isByTime() ? say("Newer") : say("Previous")}
              </Button>
              <Button size="small" variant="plain" disabled={!on()} onClick={() => on()?.()}>
                {isByTime() ? say("Older") : say("Next")}
              </Button>
            </span>
          </div>
        )}
      </Show>
    </div>
  );
}

type Line = TableLine<JSX.Element, MenuItem>;

function GroupLine(props: { group: TableGroup }) {
  return (
    <span class="interspan-table-group">
      <span>{props.group.heading}</span>
      <Show when={props.group.trail}>
        <span>{props.group.trail}</span>
      </Show>
    </span>
  );
}

function DetailLine(props: { line: Extract<Line, { kind: "detail" }>; columns: number }) {
  return (
    <tr data-detail="" style={{ "--interspan-table-depth": props.line.depth || undefined }}>
      <td colSpan={props.columns}>
        <div class="interspan-table-detail interspan-sized" data-size="small">
          {lasting(() => props.line.detail)()}
        </div>
      </td>
    </tr>
  );
}

/** A line keeps its elements while the row it stands for is the same, so opening one row never draws the others again, and
 * the arrow that was pressed keeps focus. */
function keeping(): (lines: Line[]) => Line[] {
  let before = new Map<string, Line>();
  const source = (line: Line) => (line.kind === "row" ? line.cells : line.kind === "group" ? line.group : line.detail);
  return (lines) => {
    const next = lines.map((line) => {
      const old = before.get(line.key);
      return old && old.kind === line.kind && source(old) === source(line) && (old.kind !== "row" || line.kind !== "row" || old.row === line.row) ? old : line;
    });
    before = new Map(next.map((line) => [line.key, line]));
    return next;
  };
}
