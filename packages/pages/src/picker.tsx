"use client";
import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Calendar } from "./calendar";
import { ScrollThumb } from "./scroll-thumb";
import { flag } from "./flag";
import { floatingHost, usePlacement } from "./float";

/** `icon`: a mark before the label in the list, as a provider's logo, and before the choice once it is picked. */
export type PickerOption = { value: string; label: string; icon?: ReactNode };
/** A preset by its value, or a custom span of days as yyyy-mm-dd, both ends included. */
export type PickerRange = { preset: string } | { from: string; to: string };

type Common = {
  /** What is picked: shown soft before the choice, and read out. kind many only reads it out: its noun says it. */
  label: string;
  disabled?: boolean;
  /** plain: the choice and its arrow with no fill, for a choice made in a table's row or a sidebar. */
  variant?: "secondary" | "plain";
};
/** The label is read out but not shown, where the choice says it alone ("Last 30 days"). */
type HideLabel = { hideLabel?: boolean };
/** An option whose value is "" means no filter ("Anyone"): while it is picked, the closed picker shows only its label ("Assignee"). */
type One = HideLabel & { kind: "one"; options: PickerOption[]; value: string; onChange: (value: string) => void };
type Many = {
  kind: "many";
  options: PickerOption[];
  /** Nothing picked means all of them. */
  value: string[];
  onChange: (value: string[]) => void;
  /** The plural the closed picker counts in: models gives All models, 3 models. */
  noun: string;
  hideLabel?: never;
};
type Range = HideLabel & {
  kind: "range";
  presets: PickerOption[];
  value: PickerRange;
  onChange: (value: PickerRange) => void;
  /** The last day that can be picked (YYYY-MM-DD), such as today: days after it are shown and can't be picked. */
  latest?: string;
};

/** The project an app shows and the workspace it is in: two layers in one control, each a list that switches in place. A workspace or project
 * that is the only one is left out of the list. */
export type ProjectScope = {
  workspace: ScopeLayer;
  project: ScopeLayer;
  /** The switch is under way: the list stays closed until it lands. */
  pending?: boolean;
};
export type ScopeLayer = { items: { name: string; id: string }[]; current: string; onChange: (id: string) => void };

/** Page's scope: one choice from each of two lists, in one control. */
type Scope = { kind: "scope"; scope: ProjectScope };

type Row = {
  key: string;
  label: string;
  icon?: ReactNode;
  isSelected: boolean;
  /** kind scope: the list the row is in, and its name over the list's first row. */
  layer?: ScopeLayer;
  heading?: string;
};

// A list longer than this gets a search line above it.
const SEARCH_FROM = 9;
/** The lists a scope's switcher opens: a layer with one item has nothing to pick. */
const scopeLists = ({ project, workspace }: ProjectScope) => [{ name: "Projects", layer: project }, { name: "Workspaces", layer: workspace }].filter((l) => l.layer.items.length > 1);
const nameIn = ({ items, current }: ScopeLayer) => (items.find((i) => i.id === current) ?? items[0])?.name;
const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const formatDay = (iso: string) => day.format(new Date(`${iso}T00:00:00Z`));

/**
 * The control a toolbar picks with: one look closed for every kind, a small filled block with the label, the choice and one arrow,
 * at a small button's height, so a row of them lines up with its buttons.
 * kind one picks one option. kind many picks any number, and none means all. kind range picks a preset span or two days.
 * It opens its own list under it, kept in the window, and works from the keyboard: arrows move, Enter picks, Escape closes.
 * In a form, where a choice sits on a line with a label above it, use Select.
 */
export function Picker(props: Common & (One | Many | Range)) {
  return <PickerControl {...props} />;
}

/**
 * The project an app shows and the workspace it is in (Page `scope`), as one control: the workspace, then the project in
 * ink, and one arrow. Beside the logo in a header, or in the sidebar with the workspace over the project. It opens one list: the projects, then the workspaces, each with its tick and one
 * search over both when they are many. A layer with one item is left out of the list. With nothing to switch to it is the two names.
 */
export function ScopePicker(props: { scope: ProjectScope }) {
  const { workspace, project, pending } = props.scope;
  if (scopeLists(props.scope).length > 0) return <PickerControl kind="scope" label="Project" scope={props.scope} disabled={pending} />;
  return (
    <div className="interspan-scope">
      <ScopeNames workspace={workspace} project={project} />
    </div>
  );
}

function ScopeNames(props: { workspace: ScopeLayer; project: ScopeLayer }) {
  return (
    <span className="interspan-scope-names">
      <span className="interspan-scope-workspace">{nameIn(props.workspace)}</span>
      <span className="interspan-scope-project">{nameIn(props.project)}</span>
    </span>
  );
}

function PickerControl(props: Common & (One | Many | Range | Scope)) {
  const id = useId();
  const listId = `${id}-list`;
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const panel = usePlacement(isOpen, trigger, "bottom", true);
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const lists = props.kind === "scope" ? scopeLists(props.scope) : [];
  const options: PickerOption[] = props.kind === "scope" ? [] : props.kind === "range" ? props.presets : props.options;
  const isCustomValue = props.kind === "range" && "from" in props.value;
  const isSearchable = props.kind !== "range" && options.length + lists.reduce((n, l) => n + l.layer.items.length, 0) >= SEARCH_FROM;
  // When one option has a mark, every row keeps its room, so labels start on one edge whether a row has a mark or not.
  const hasIcons = options.some((o) => o.icon);
  const words = query.trim().toLowerCase();

  const rows: Row[] = [];
  if (props.kind === "many" && !words) rows.push({ key: "", label: `All ${props.noun}`, isSelected: props.value.length === 0 });
  for (const option of options) {
    if (words && !option.label.toLowerCase().includes(words)) continue;
    const isSelected =
      props.kind === "one"
        ? props.value === option.value
        : props.kind === "many"
          ? props.value.includes(option.value)
          : props.kind === "range" && "preset" in props.value && props.value.preset === option.value;
    rows.push({ key: option.value, label: option.label, icon: option.icon, isSelected });
  }
  if (props.kind === "range") rows.push({ key: "custom", label: "Custom", isSelected: isCustomValue });
  for (const { name, layer } of lists)
    layer.items
      .filter((i) => i.name.toLowerCase().includes(words))
      .forEach((i, at) => rows.push({ key: i.id, label: i.name, isSelected: i.id === layer.current, layer, heading: at === 0 && lists.length > 1 ? name : undefined }));

  let shown = "";
  let shownIcon: ReactNode = null;
  const isUnfiltered = props.kind === "one" && props.value === "" && options.some((o) => o.value === "");
  if (isUnfiltered) shown = props.label;
  else if (props.kind === "one") {
    const picked = options.find((o) => o.value === props.value);
    shown = picked?.label ?? "";
    shownIcon = picked?.icon ?? null;
  } else if (props.kind === "many")
    shown =
      props.value.length === 0
        ? `All ${props.noun}`
        : props.value.length === 1
          ? (options.find((o) => o.value === props.value[0])?.label ?? "")
          : `${props.value.length} ${props.noun}`;
  else if (props.kind === "range") shown = "from" in props.value ? `${formatDay(props.value.from)} to ${formatDay(props.value.to)}` : (options.find((o) => "preset" in props.value && o.value === props.value.preset)?.label ?? "");

  const open = () => {
    setQuery("");
    setActive(Math.max(0, rows.findIndex((r) => r.isSelected)));
    setIsCustom(isCustomValue);
    if (props.kind === "range" && "from" in props.value) {
      setFrom(props.value.from);
      setTo(props.value.to);
    }
    setIsOpen(true);
  };
  const close = (isReturningFocus: boolean) => {
    setIsOpen(false);
    if (isReturningFocus) trigger?.focus({ preventScroll: true });
  };

  const choose = (row: Row | undefined) => {
    if (!row) return;
    if (props.kind === "scope") {
      close(true);
      if (!row.isSelected) row.layer?.onChange(row.key);
    } else if (props.kind === "one") {
      props.onChange(row.key);
      close(true);
    } else if (props.kind === "many") {
      if (row.key === "") props.onChange([]);
      else props.onChange(row.isSelected ? props.value.filter((v) => v !== row.key) : [...props.value, row.key]);
    } else if (row.key === "custom") {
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
    if (isOpen) panel.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [isOpen, active, panel]);

  const { mode, container } = floatingHost(trigger, isOpen);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = rows.length - 1;
    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }
    const move = (to: number) => {
      e.preventDefault();
      setActive(Math.min(Math.max(0, to), last));
    };
    if (e.key === "ArrowDown") move(active + 1);
    else if (e.key === "ArrowUp") move(active - 1);
    else if (e.key === "Home" && !isSearchable) move(0);
    else if (e.key === "End" && !isSearchable) move(last);
    else if (e.key === "Enter") {
      e.preventDefault();
      choose(rows[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") close(false);
  };

  const isRangeReady = from !== "" && to !== "" && from <= to;
  const activeId = isOpen && rows[active] ? `${id}-row-${active}` : undefined;

  let custom: ReactNode = null;
  if (props.kind === "range" && isCustom)
    custom = (
      <form
        className="interspan-picker-custom"
        onSubmit={(e) => {
          e.preventDefault();
          if (!isRangeReady) return;
          props.onChange({ from, to });
          close(true);
        }}
      >
        <Calendar
          from={from}
          to={to}
          max={props.latest}
          onPick={(day) => {
            if (from === "" || to !== "") {
              setFrom(day);
              setTo("");
            } else if (day < from) {
              setTo(from);
              setFrom(day);
            } else setTo(day);
          }}
        />
        <button className="interspan-button" data-size="small" data-variant="secondary" type="submit" disabled={!isRangeReady}>
          <span className="interspan-button-label">Apply</span>
        </button>
      </form>
    );

  return (
    <>
      <button
        ref={setTrigger}
        type="button"
        className={props.kind === "scope" ? "interspan-scope" : "interspan-button interspan-picker"}
        data-size={props.kind === "scope" ? undefined : "small"}
        data-variant={props.kind === "scope" ? undefined : (props.variant ?? "secondary")}
        data-open={flag(isOpen)}
        role="combobox"
        aria-label={props.label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={isSearchable ? undefined : activeId}
        disabled={props.disabled}
        onClick={() => (isOpen ? close(false) : open())}
        onKeyDown={onKeyDown}
      >
        {shownIcon ? (
          <span className="interspan-button-icon" data-side="left" aria-hidden="true">
            {shownIcon}
          </span>
        ) : null}
        {props.kind === "scope" ? (
          <ScopeNames workspace={props.scope.workspace} project={props.scope.project} />
        ) : (
          <span className="interspan-button-label">
            {props.hideLabel || props.kind === "many" || isUnfiltered ? null : <span className="interspan-picker-label">{props.label} </span>}
            {shown}
          </span>
        )}
        <span className="interspan-picker-arrow" aria-hidden="true" />
      </button>
      {container
        ? createPortal(
            <div ref={panel} popover="manual" className="interspan interspan-picker-panel" data-mode={mode} onKeyDown={(e) => e.key === "Escape" && close(true)}>
              {isSearchable ? (
                <input
                  ref={search}
                  className="interspan-picker-search"
                  type="search"
                  placeholder="Search"
                  aria-label={`Search ${props.label.toLowerCase()}`}
                  role="combobox"
                  aria-expanded
                  aria-controls={listId}
                  aria-activedescendant={activeId}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.currentTarget.value);
                    setActive(0);
                  }}
                  onKeyDown={onKeyDown}
                />
              ) : null}
              <div className="interspan-picker-list interspan-scroll" data-axis="y" id={listId} role="listbox" aria-label={props.label} aria-multiselectable={props.kind === "many" || lists.length > 1 || undefined}
                // A press on a row keeps focus where the keys go.
                onMouseDown={(e) => e.preventDefault()}
              >
                {rows.map((row, index) => (
                  <Fragment key={`${row.layer === undefined ? "" : lists.findIndex((l) => l.layer === row.layer)}${row.key}`}>
                    {row.heading ? (
                      <div className="interspan-menu-heading" data-divider={flag(index > 0)} aria-hidden="true">
                        {row.heading}
                      </div>
                    ) : null}
                    <div
                      id={`${id}-row-${index}`}
                      data-index={index}
                      className="interspan-picker-option"
                      role="option"
                      aria-selected={row.isSelected}
                      aria-description={lists.length > 1 ? lists.find((l) => l.layer === row.layer)?.name : undefined}
                      data-active={flag(index === active)}
                      onPointerMove={() => index !== active && setActive(index)}
                      onClick={() => choose(row)}
                    >
                      <span className="interspan-picker-option-label">
                        {hasIcons ? (
                          <span className="interspan-picker-icon" aria-hidden="true">
                            {row.icon}
                          </span>
                        ) : null}
                        {row.label}
                      </span>
                      <span className="interspan-picker-tick" aria-hidden="true" />
                    </div>
                  </Fragment>
                ))}
                {rows.length === 0 ? <p className="interspan-picker-none">No matches</p> : null}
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
