"use client";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Calendar } from "./calendar";
import { ScrollThumb } from "./scroll-thumb";
import { flag } from "./flag";
import { useFieldError } from "./field-error";
import { floatingHost, usePlacement } from "./float";
import { optionLoader, type Loaded } from "./option-loader";
import { pickerParts, pickerRows, type PickerRow } from "./picker-rows";
import { pickEnd, spanParts, spanWords } from "./picker-span";

/** `icon`: a mark before the label in the list, as a provider's logo, and before the choice once it is picked. */
export type PickerOption = {
  value: string;
  label: string;
  icon?: ReactNode;
  /** A quiet second line, as an owner's email or an id. Search finds it too. */
  note?: string;
  /** The name over this option and those after it with the same one: Recent, Starred. */
  group?: string;
};
/** A preset by its value, or a custom span, both ends included: days as yyyy-mm-dd, or with `by="hour"` moments as yyyy-mm-ddThh:mm. */
export type PickerRange = { preset: string } | { from: string; to: string };

type Common = {
  /** What is picked: shown soft before the choice, and read out. kind many only reads it out: its noun says it. */
  label: string;
  disabled?: boolean;
  /** A step that leads on from the list, held at its foot: New project. */
  action?: { name: string; icon?: ReactNode; onSelect: () => void };
};
type InToolbar = {
  /** plain: the choice and its arrow with no fill, for a choice made in a table's row or a sidebar. */
  variant?: "secondary" | "plain";
  /** A mark alone in place of the words, on a plain square button, where the choice already stands beside it: a breadcrumb's name. */
  icon?: ReactNode;
  name?: never;
  size?: never;
  placeholder?: never;
  error?: never;
  fill?: never;
};
/** In a form: the box of a Field with its label over it, for a list that Select is too short for. Its form gets the value under `name`. */
type InForm = {
  variant: "field";
  name: string;
  size?: "small" | "large";
  /** Shown while nothing is picked. */
  placeholder?: string;
  /** What is wrong, in a few words. It turns the line red and is read out. */
  error?: string;
  /** Fills what holds it, however wide, like a Field with `fill`. */
  fill?: boolean;
  icon?: never;
};
type Find = {
  /**
   * Finds options as someone types, for a list too long to send: it is asked after a short rest with the words typed, and
   * `signal` tells when a newer search took its place. `options` is what shows before any typing, such as the recent ones.
   * Throw when it fails: the list says so and offers another try.
   */
  load?: (words: string, signal: AbortSignal) => Promise<readonly PickerOption[]>;
  /** What to type, in the empty search line: "Name, email or ID". */
  searchFor?: string;
};
/** The label is read out but not shown, where the choice says it alone ("Last 30 days"). */
type HideLabel = { hideLabel?: boolean };
/** An option whose value is "" means no filter ("Anyone"): while it is picked, the closed picker shows only its label ("Assignee"). */
type One = (InToolbar | InForm) &
  HideLabel &
  Find & {
    kind: "one";
    options: PickerOption[];
    value: string;
    onChange: (value: string) => void;
    /** What was typed can be picked as it is, for a name the list may not know. */
    allowTyped?: boolean;
  };
type Many = InToolbar &
  Find & {
  kind: "many";
  options: PickerOption[];
  /** Nothing picked means all of them. */
  value: string[];
  onChange: (value: string[]) => void;
  /** The plural the closed picker counts in: models gives All models, 3 models. */
  noun: string;
  hideLabel?: never;
};
type Range = InToolbar &
  HideLabel & {
  kind: "range";
  presets: PickerOption[];
  value: PickerRange;
  onChange: (value: PickerRange) => void;
  /** The last day that can be picked (YYYY-MM-DD), such as today: days after it are shown and can't be picked. */
  latest?: string;
  /** hour: the custom span takes a time at each end. */
  by?: "day" | "hour";
  /** The zone the times are read in, shown under them: "UTC", "PST". */
  zone?: string;
  /** Says what is wrong with a custom span, such as "90 days at most", and holds Apply. */
  validate?: (span: { from: string; to: string }) => string | null | undefined;
};

/** The project an app shows and the workspace it is in: two layers in one control, each a list that switches in place. A
 * workspace or project that is the only one is left out of the list. */
export type ProjectScope = {
  workspace: ScopeLayer;
  project: ScopeLayer;
  /** The switch is under way: the list stays closed until it lands. */
  pending?: boolean;
};
export type ScopeLayer = { items: { name: string; id: string }[]; current: string; onChange: (id: string) => void };

/** Page's scope: kind many with one pick in each of its two groups. It closes on a pick, and hands over that pick alone. */
type InScope = { scope?: ProjectScope };

// A list longer than this gets a search line above it.
const SEARCH_FROM = 9;

const nameIn = ({ items, current }: ScopeLayer) => (items.find((i) => i.id === current) ?? items[0])?.name;
/** The rows a scope opens, projects first. A layer with one item has nothing to pick, and one layer alone needs no name. */
const scopeRows = ({ project, workspace }: ProjectScope) => {
  const layers = [{ group: "Projects", layer: project }, { group: "Workspaces", layer: workspace }].filter((l) => l.layer.items.length > 1);
  return layers.flatMap(({ group, layer }) =>
    layer.items.map((i) => ({ value: `${group}:${i.id}`, label: i.name, group: layers.length > 1 ? group : undefined, isCurrent: i.id === layer.current, pick: () => layer.onChange(i.id) })),
  );
};

/**
 * The control a toolbar picks with: one look closed for every kind, a small filled block with the label, the choice and one arrow,
 * at a small button's height, so a row of them lines up with its buttons.
 * kind one picks one option. kind many picks any number, and none means all. kind range picks a preset span or two days.
 * It opens its own list under it, kept in the window, and works from the keyboard: arrows move, Enter picks, Escape closes.
 * In a form use Select for a short list, and `variant="field"` here for one to search.
 */
export function Picker(props: Common & (One | Many | Range)) {
  return <PickerControl {...props} />;
}

/**
 * The project an app shows and the workspace it is in (Page `scope`), as one control: the workspace, then the project in
 * ink, and one arrow. Beside the logo in a header, or in the sidebar with the workspace over the project. It opens one
 * list: the projects, then the workspaces, each with its tick, and one search over both when they are many. With nothing
 * to switch to it is the two names.
 */
export function ScopePicker(props: { scope: ProjectScope }) {
  const rows = scopeRows(props.scope);
  if (rows.length === 0)
    return (
      <div className="interspan-scope">
        <ScopeNames scope={props.scope} />
      </div>
    );
  return (
    <PickerControl
      kind="many"
      label="Project"
      noun="projects"
      scope={props.scope}
      disabled={props.scope.pending}
      options={rows}
      value={rows.filter((r) => r.isCurrent).map((r) => r.value)}
      onChange={([value]) => rows.find((r) => r.value === value)?.pick()}
    />
  );
}

function ScopeNames(props: { scope: ProjectScope }) {
  return (
    <span className="interspan-scope-names">
      <span className="interspan-scope-workspace">{nameIn(props.scope.workspace)}</span>
      <span className="interspan-scope-project">{nameIn(props.scope.project)}</span>
    </span>
  );
}

function PickerControl(props: Common & (One | Many | Range) & InScope) {
  const id = useId();
  const listId = `${id}-list`;
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const panel = usePlacement(isOpen, trigger, "bottom", !props.icon);
  const [active, setActive] = useState(0);
  // The step at the foot is never what a first Enter takes: someone has to move to it.
  const [hasMoved, setHasMoved] = useState(false);
  const [query, setQuery] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [span, setSpan] = useState(spanParts("", ""));
  const [loaded, setLoaded] = useState<Loaded<PickerOption>>({ status: "idle", options: null });
  const [loader] = useState(() => optionLoader<PickerOption>(setLoaded));
  // What was picked from a search, which the page's own options may never hold.
  const [found, setFound] = useState<readonly PickerOption[]>([]);
  useEffect(() => loader.stop, [loader]);
  const error = useFieldError(props.name ?? "", props.error);

  const own = props.kind === "range" ? props.presets : props.options;
  const load = props.kind === "range" ? undefined : props.load;
  const allowsTyped = props.kind === "one" && props.allowTyped;
  const picked = props.kind === "one" ? [props.value] : props.kind === "many" ? props.value : "preset" in props.value ? [props.value.preset] : [];
  const options = [...own, ...found.filter((f) => picked.includes(f.value) && !own.some((o) => o.value === f.value))];
  const isCustomValue = props.kind === "range" && "from" in props.value;
  const isSearchable = props.kind !== "range" && (load !== undefined || allowsTyped || own.length >= SEARCH_FROM);
  const rows = pickerRows({
    options,
    found: loaded.options,
    words: query,
    picked,
    all: props.kind === "many" && !props.scope ? `All ${props.noun}` : undefined,
    allowTyped: allowsTyped,
    custom: props.kind === "range" ? { isSelected: isCustomValue } : undefined,
    action: props.action,
  });
  // When one option has a mark, every row keeps its room, so labels start on one edge whether a row has a mark or not.
  const hasIcons = rows.some((row) => row.icon);
  const last = rows.length - 1;
  const at = rows[Math.min(active, last)]?.kind === "action" && !hasMoved ? -1 : Math.min(active, last);

  const nameOf = (value: string) => options.find((o) => o.value === value)?.label ?? value;
  let shown: string;
  let shownIcon: ReactNode = null;
  const isField = props.variant === "field";
  const isUnfiltered = props.kind === "one" && props.value === "" && (isField || own.some((o) => o.value === ""));
  if (isUnfiltered) shown = isField ? (props.placeholder ?? "Choose") : props.label;
  else if (props.kind === "one") {
    shown = nameOf(props.value);
    shownIcon = options.find((o) => o.value === props.value)?.icon ?? null;
  } else if (props.kind === "many") shown = props.value.length === 0 ? `All ${props.noun}` : props.value.length === 1 ? nameOf(props.value[0] ?? "") : `${props.value.length} ${props.noun}`;
  else shown = "from" in props.value ? spanWords(props.value.from, props.value.to) : nameOf(props.value.preset);

  const type = (words: string, rest?: number) => {
    setQuery(words);
    setActive(0);
    setHasMoved(false);
    if (load) loader.find(words.trim(), load, rest);
  };
  const open = () => {
    type("");
    setActive(Math.max(0, pickerRows({ options, found: null, words: "", picked, all: props.kind === "many" && !props.scope ? "All" : undefined, custom: props.kind === "range" ? { isSelected: isCustomValue } : undefined }).findIndex((r) => r.isSelected)));
    setIsCustom(isCustomValue);
    if (props.kind === "range" && "from" in props.value) setSpan(spanParts(props.value.from, props.value.to));
    setIsOpen(true);
  };
  const close = (isReturningFocus: boolean) => {
    loader.stop();
    setIsOpen(false);
    if (isReturningFocus) trigger?.focus({ preventScroll: true });
  };

  const choose = (row: PickerRow<ReactNode> | undefined) => {
    if (!row) return;
    if (row.kind === "action") {
      close(true);
      props.action?.onSelect();
      return;
    }
    const option = loaded.options?.find((o) => o.value === row.key);
    if (option) setFound([...found.filter((f) => f.value !== option.value), option]);
    if (props.kind === "one") {
      props.onChange(row.key);
      close(true);
    } else if (props.kind === "many" && props.scope) {
      close(true);
      if (!row.isSelected) props.onChange([row.key]);
    } else if (props.kind === "many") {
      if (row.kind === "all") props.onChange([]);
      else props.onChange(row.isSelected ? props.value.filter((v) => v !== row.key) : [...props.value, row.key]);
    } else if (row.kind === "custom") {
      setIsCustom(true);
    } else {
      props.onChange({ preset: row.key });
      close(true);
    }
  };

  // A press anywhere else closes it, as a list the browser draws would.
  useEffect(() => {
    if (!isOpen) return;
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!trigger?.contains(target) && !panel.current?.contains(target)) close(false);
    };
    addEventListener("pointerdown", onPress, true);
    return () => removeEventListener("pointerdown", onPress, true);
  });
  // A searchable list takes the keys in its search line; any other list leaves focus on the picker.
  useEffect(() => {
    if (isOpen && isSearchable) search.current?.focus({ preventScroll: true });
  }, [isOpen, isSearchable]);
  // The active row stays in view as the arrows move it.
  useEffect(() => {
    if (isOpen) panel.current?.querySelector(`[data-index="${at}"]`)?.scrollIntoView({ block: "nearest" });
  }, [isOpen, at, panel]);

  const { mode, container } = floatingHost(trigger, isOpen);

  const onKeyDown = (e: KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }
    const move = (to: number) => {
      e.preventDefault();
      setHasMoved(true);
      setActive(Math.min(Math.max(0, to), last));
    };
    if (e.key === "ArrowDown") move(at + 1);
    else if (e.key === "ArrowUp") move(at - 1);
    else if (e.key === "Home" && !isSearchable) move(0);
    else if (e.key === "End" && !isSearchable) move(last);
    else if (e.key === "Enter") {
      e.preventDefault();
      if (at < 0 && loaded.status === "failed") type(query, 0);
      else choose(rows[at]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") close(false);
  };

  const activeId = isOpen && rows[at] ? `${id}-row-${at}` : undefined;

  let custom: ReactNode = null;
  if (props.kind === "range" && isCustom) {
    const { latest, zone, onChange } = props;
    const byHour = props.by === "hour";
    const end = (day: string, time: string) => (byHour ? `${day}T${time}` : day);
    const value = { from: end(span.from, span.fromTime), to: end(span.to, span.toTime) };
    const isWhole = span.from !== "" && span.to !== "" && value.from <= value.to && (!byHour || (span.fromTime !== "" && span.toTime !== "" && value.from < value.to));
    const wrong = isWhole ? props.validate?.(value) : null;
    const time = (name: string, at: "fromTime" | "toTime") => (
      <label className="interspan-picker-time">
        <span>{name}</span>
        <input type="time" value={span[at]} required onChange={(e) => setSpan({ ...span, [at]: e.currentTarget.value })} />
      </label>
    );
    custom = (
      <form
        className="interspan-picker-custom"
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isWhole || wrong) return;
          onChange(value);
          close(true);
        }}
      >
        <Calendar from={span.from} to={span.to} max={latest} onPick={(day) => setSpan({ ...span, ...pickEnd(day, span.from, span.to) })} />
        {byHour ? (
          <div className="interspan-picker-times">
            {time("From", "fromTime")}
            {time("To", "toTime")}
          </div>
        ) : null}
        {zone ? <p className="interspan-picker-zone">Times in {zone}</p> : null}
        {wrong ? (
          <p className="interspan-picker-wrong" role="alert">
            {wrong}
          </p>
        ) : null}
        <button className="interspan-button" data-size="small" data-variant="secondary" type="submit" disabled={!isWhole || Boolean(wrong)}>
          <span className="interspan-button-label">Apply</span>
        </button>
      </form>
    );
  }

  const opener = {
    ref: setTrigger,
    type: "button" as const,
    role: "combobox",
    "aria-haspopup": "listbox" as const,
    "aria-expanded": isOpen,
    "aria-controls": isOpen ? listId : undefined,
    "aria-activedescendant": isSearchable ? undefined : activeId,
    disabled: props.disabled,
    onClick: () => (isOpen ? close(false) : open()),
    onKeyDown,
  };
  const option = ({ row, index }: { row: PickerRow<ReactNode>; index: number }) => (
    <div
      key={`${row.group ?? ""}-${row.kind ?? ""}-${row.key}`}
      id={`${id}-row-${index}`}
      data-index={index}
      className="interspan-picker-option"
      role="option"
      aria-selected={row.isSelected}
      data-active={flag(index === at)}
      data-kind={row.kind}
      onPointerMove={() => {
        if (index === at) return;
        setHasMoved(true);
        setActive(index);
      }}
      onClick={() => choose(row)}
    >
      <span className="interspan-picker-option-label">
        {hasIcons ? (
          <span className="interspan-picker-icon" aria-hidden="true">
            {row.icon}
          </span>
        ) : null}
        {row.note ? (
          <span className="interspan-picker-words">
            <span>{row.label}</span>
            <span className="interspan-picker-note">{row.note}</span>
          </span>
        ) : (
          row.label
        )}
      </span>
      <span className="interspan-picker-tick" aria-hidden="true" />
    </div>
  );
  const step = rows[last]?.kind === "action" ? rows[last] : undefined;
  const matches = rows.length - (step ? 1 : 0);

  return (
    <>
      {isField ? (
        <div className="interspan-field" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)} data-invalid={flag(!!error)} data-fill={flag(props.fill)}>
          <label htmlFor={id} className={props.hideLabel ? "interspan-visually-hidden" : undefined}>
            {props.label}
          </label>
          <button {...opener} id={id} className="interspan-field-date" data-empty={isUnfiltered ? "" : undefined} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined}>
            <span className="interspan-picker-chosen">
              {shownIcon ? (
                <span className="interspan-picker-icon" aria-hidden="true">
                  {shownIcon}
                </span>
              ) : null}
              <span>{shown}</span>
            </span>
          </button>
          <input type="hidden" name={props.name} value={props.value} />
          {error ? (
            <p className="interspan-field-error" id={`${id}-error`} role="alert">
              {error}
            </p>
          ) : null}
        </div>
      ) : props.scope ? (
        <button {...opener} className="interspan-scope" aria-label={props.label}>
          <ScopeNames scope={props.scope} />
          <span className="interspan-picker-arrow" aria-hidden="true" />
        </button>
      ) : (
        <button {...opener} className="interspan-button interspan-picker" data-size="small" data-variant={props.icon ? "plain" : (props.variant ?? "secondary")} data-icon-only={flag(props.icon !== undefined)} data-open={flag(isOpen)} aria-label={props.label}>
          {props.icon ? (
            <span className="interspan-button-icon" data-side="only" aria-hidden="true">
              {props.icon}
            </span>
          ) : (
            <>
              {shownIcon ? (
                <span className="interspan-button-icon" data-side="left" aria-hidden="true">
                  {shownIcon}
                </span>
              ) : null}
              <span className="interspan-button-label">
                {props.hideLabel || props.kind === "many" || isUnfiltered ? null : <span className="interspan-picker-label">{props.label} </span>}
                {shown}
              </span>
              <span className="interspan-picker-arrow" aria-hidden="true" />
            </>
          )}
        </button>
      )}
      {container
        ? createPortal(
            <div ref={panel} popover="manual" className="interspan interspan-picker-panel" data-mode={mode} data-width={load ? "panel" : undefined} onKeyDown={(e) => e.key === "Escape" && close(true)}>
              {isSearchable ? (
                <div className="interspan-picker-find" data-loading={flag(loaded.status === "loading")}>
                  <input
                    ref={search}
                    className="interspan-picker-search"
                    type="search"
                    placeholder={props.searchFor ?? "Search"}
                    aria-label={`Search ${props.label.toLowerCase()}`}
                    role="combobox"
                    aria-expanded
                    aria-controls={listId}
                    aria-activedescendant={activeId}
                    autoComplete="off"
                    spellCheck={false}
                    value={query}
                    onChange={(e) => type(e.currentTarget.value)}
                    onKeyDown={onKeyDown}
                  />
                </div>
              ) : null}
              <div
                className="interspan-picker-list interspan-scroll"
                data-axis="y"
                id={listId}
                role="listbox"
                aria-label={props.label}
                aria-multiselectable={props.kind === "many" || undefined}
                aria-busy={loaded.status === "loading" || undefined}
                // A press on a row keeps focus where the keys go.
                onMouseDown={(e) => e.preventDefault()}
              >
                {pickerParts(step ? rows.slice(0, -1) : rows).map((part, n) =>
                  part.name ? (
                    <div key={part.name} role="group" aria-label={part.name}>
                      <p className="interspan-picker-group" data-divider={flag(n > 0)} aria-hidden="true">
                        {part.name}
                      </p>
                      {part.rows.map(option)}
                    </div>
                  ) : (
                    part.rows.map(option)
                  ),
                )}
                {matches === 0 ? <PickerState status={loaded.status} isIdle={!query} onRetry={() => type(query, 0)} /> : null}
                {step ? option({ row: step, index: last }) : null}
              </div>
              <ScrollThumb axis="y" />
              {custom}
            </div>,
            container,
          )
        : null}
    </>
  );
}

/** What stands where the rows would when there are none: the room of one row while it looks, then why there is nothing. */
function PickerState(props: { status: Loaded<PickerOption>["status"]; isIdle: boolean; onRetry: () => void }) {
  return (
    <p className="interspan-picker-none" role="status">
      {props.status === "failed" ? (
        <>
          Couldn’t search.{" "}
          <button type="button" className="interspan-picker-retry" onClick={props.onRetry}>
            Try again
          </button>
        </>
      ) : props.status === "loading" ? (
        "\u00a0"
      ) : props.isIdle ? (
        "Type to search"
      ) : (
        "No matches"
      )}
    </p>
  );
}
