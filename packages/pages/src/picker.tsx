"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Calendar } from "./calendar";
import { Clearable } from "./clearable";
import { ScrollThumb } from "./scroll-thumb";
import { describedBy, flag, passThrough, type ControlPassThroughProps } from "./flag";
import { floatingHost, usePlacement } from "./float";
import { moveFocus } from "./keyboard";
import { isTabOut } from "./tab-stops";
import { optionLoader, type Loaded } from "./option-loader";
import { countWords, manyWords, pickerParts, pickerRows, type PickerRow } from "./picker-rows";
import { useFormReset, useOwnValue, type OwnValue } from "./own-value";
import { isComposing, spendPress } from "./press";
import { useValidity } from "./validity";
import { pickEnd, spanParts, spanWords } from "./picker-span";
import { AfterName, type NameTag } from "./badge";
import { say } from "./words";
import { drawnAround, drawnOnScroll, NONE_DRAWN, placeKeeper, widest } from "./picker-window";

/** `icon`: a mark before the label in the list, as a provider's logo, and before the choice once it is picked. */
export type PickerOption = {
  value: string;
  label: string;
  icon?: ReactNode;
  /** Right after the label, for a person: what to know of them, as OOO. */
  tag?: NameTag;
  /** A quiet second line, as an owner's email or an id. Search finds it too. */
  note?: string;
  /** The name over this option and those after it with the same one: Recent, Starred. */
  group?: string;
  /** How many there are of it, quiet at the end of its row: 1.3K. The closed picker leaves it out. */
  count?: number;
};
/** A preset by its value, or a custom span, both ends included: days as yyyy-mm-dd, or with `by="hour"` moments as yyyy-mm-ddThh:mm. */
export type PickerRange = { preset: string } | { from: string; to: string };

type Common = {
  /** What is picked: shown soft before the choice, and read out. kind many with a `noun` only reads it out: its noun says it. */
  label: string;
  disabled?: boolean;
  /** A step that leads on from the list, held at its foot: New project. */
  action?: { name: string; icon?: ReactNode; onSelect: () => void };
};
type InToolbar = {
  /** plain: the choice and its arrow with no fill, for a choice made in a table's row or a sidebar. */
  variant?: "secondary" | "plain";
  /** Closed, it is as wide as its longest choice, so nothing beside it moves when another is picked. Then its first row clears it, not a cross. For a short list. */
  steady?: boolean;
  /** A mark alone in place of the words, on a plain square button, where the choice already stands beside it: a breadcrumb's name. */
  icon?: ReactNode;
  name?: never;
  size?: never;
  placeholder?: never;
  required?: never;
  error?: never;
  hint?: never;
  onBlur?: never;
  fill?: never;
};
/** In a form: the box of a Field with its label over it, for a list that Select is too short for. Its form gets the value under `name`. */
type InForm = {
  variant: "field";
  /** What a form sends it as. */
  name: string;
  /** large when left out. */
  size?: "small" | "large";
  /** Shown while nothing is picked. */
  placeholder?: string;
  /** The form can't be sent without it. */
  required?: boolean;
  /** What is wrong, in a few words. It turns the line red and is read out. */
  error?: string;
  /** One line under the box on what to pick or how it is used. An error takes its place. */
  hint?: string;
  /** Runs when focus leaves the box. */
  onBlur?: () => void;
  /** Fills what holds it, however wide, like a Field with `fill`. */
  fill?: boolean;
  icon?: never;
  steady?: never;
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
  /** The options of what is picked, where `options` may not hold them yet: a page opened with a value from its address. The
   * closed picker then says the label and not the value. */
  chosen?: readonly PickerOption[];
};
/** The label is read out but not shown, where the choice says it alone ("Last 30 days"). */
type HideLabel = {
  /** The label is read out but not shown. */
  hideLabel?: boolean;
};
/** An option whose value is "" means no filter ("Anyone"): while it is picked, the closed picker shows only its label ("Assignee"). */
type One = (
  | (InToolbar & {
      /**
       * Makes it a filter: the words for no filter, "All projects", first in the list and shown while `value` is "". Once
       * something is picked the picker names itself ("Project Acme") and a joined cross clears it.
       */
      all?: string;
    })
  | (InForm & { all?: never })
) &
  HideLabel &
  Find & {
    /** What it is for. See the note over the component. */
    kind: "one";
    /** What can be chosen, in order. */
    options: readonly PickerOption[];
    /** What was typed can be picked as it is, for a name the list may not know. */
    allowTyped?: boolean;
  } & OwnValue<string>;
type Many = InToolbar &
  Find & {
  /** What it is for. See the note over the component. */
  kind: "many";
  /** What can be chosen, in order. */
  options: readonly PickerOption[];
  /** Nothing picked means all of them. */
  value: readonly string[];
  /** Runs with the new value. */
  onChange: (value: string[]) => void;
  hideLabel?: never;
} & (
    | {
      /** The plural the closed picker counts in: models gives All models, 3 models. */
      noun: string;
      all?: never;
    }
    | { /** In place of `noun`, makes it a filter, as for kind one: All providers, then Provider 3 and a joined cross. */ all: string; noun?: never }
  );
type Range = InToolbar &
  HideLabel & {
  /** What it is for. See the note over the component. */
  kind: "range";
  /** The spans to pick with one press. */
  presets: readonly PickerOption[];
  value: PickerRange;
  /** Runs with the new value. */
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

// A list longer than this gets a search line above it.
const SEARCH_FROM = 9;

/**
 * The control a toolbar picks with: one look closed for every kind, a small filled block with the label, the choice and one arrow,
 * at a small button's height, so a row of them lines up with its buttons.
 * kind one picks one option. kind many picks any number, and none means all. kind range picks a preset span or two days.
 * `all` makes one or many a filter, with a cross that clears it; a row of those is Filters.
 * It opens its own list under it, kept in the window, and works from the keyboard: arrows move, Enter picks, Escape closes.
 * In a form use Select for a short list, and `variant="field"` here for one to search. kind one can keep its own value: leave
 * `value` out, with a `defaultValue` or not.
 */
export function Picker(props: Common & (One | Many | Range) & ControlPassThroughProps) {
  const id = useId();
  const listId = `${id}-list`;
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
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
  const { error, onInvalid, clear: clearError } = useValidity(props.name ?? "", props.error);
  const [one, setOne] = useOwnValue<string>(props.kind === "one" ? props : {}, "");
  useFormReset(trigger, () => props.kind === "one" && props.value === undefined && setOne(props.defaultValue ?? ""));
  const [drawnBefore, setDrawn] = useState(NONE_DRAWN);
  const [keepPlace] = useState(placeKeeper);

  const own = props.kind === "range" ? props.presets : props.options;
  const load = props.kind === "range" ? undefined : props.load;
  const allowsTyped = props.kind === "one" && props.allowTyped;
  const picked = props.kind === "one" ? [one] : props.kind === "many" ? props.value : "preset" in props.value ? [props.value.preset] : [];
  const known = (props.kind !== "range" && props.chosen) || [];
  const more = [...found, ...known.filter((k) => !found.some((f) => f.value === k.value))];
  const options = [...own, ...more.filter((f) => picked.includes(f.value) && !own.some((o) => o.value === f.value))];
  const isCustomValue = props.kind === "range" && "from" in props.value;
  const isSearchable = props.kind !== "range" && (load !== undefined || allowsTyped || own.length >= SEARCH_FROM);
  // What it says while nothing is picked, and its first row.
  const all = props.kind === "many" ? (props.all ?? say("All {noun}", { noun: props.noun })) : props.kind === "one" ? props.all : undefined;
  const isNone = (props.kind === "one" && one === "") || (props.kind === "many" && props.value.length === 0);
  const rows = pickerRows({
    options,
    found: loaded.options,
    words: query,
    picked,
    all,
    allowTyped: allowsTyped,
    custom: props.kind === "range" ? { isSelected: isCustomValue } : undefined,
    action: props.action,
  });
  // When one option has a mark, every row keeps its room, so labels start on one edge whether a row has a mark or not.
  const hasIcons = rows.some((row) => row.icon);
  const last = rows.length - 1;
  const at = rows[Math.min(active, last)]?.kind === "action" && !hasMoved ? -1 : Math.min(active, last);
  const step = rows[last]?.kind === "action" ? rows[last] : undefined;
  const matches = rows.length - (step ? 1 : 0);
  // Of a long list only the rows around the one in focus are drawn (picker-window.ts).
  const drawn = isOpen ? drawnAround(drawnBefore, at, matches) : NONE_DRAWN;
  if (drawn !== drawnBefore) setDrawn(drawn);
  const isPart = drawn.to - drawn.from < matches;
  const sizer = isPart && !load ? widest(rows) : undefined;

  const nameOf = (value: string) => options.find((o) => o.value === value)?.label ?? value;
  let shown: string;
  let shownIcon: ReactNode = null, shownTag: NameTag | undefined;
  const isField = props.variant === "field";
  // A field whose list has an option for nothing, "No project", shows that option.
  const isUnfiltered = props.kind === "one" && one === "" && all === undefined && !(isField && options.some((o) => o.value === ""));
  if (isNone && all !== undefined) shown = all;
  else if (isUnfiltered) shown = isField ? (props.placeholder ?? say("Choose")) : props.label;
  else if (props.kind === "one") {
    shown = nameOf(one);
    const picked = options.find((o) => o.value === one);
    shownIcon = picked?.icon ?? null;
    shownTag = picked?.tag;
  } else if (props.kind === "many") {
    shown = manyWords(props.value.map(nameOf), props.noun);
    const picked = props.value.length === 1 ? options.find((o) => o.value === props.value[0]) : undefined;
    shownIcon = picked?.icon ?? null;
    shownTag = picked?.tag;
  }
  else shown = "from" in props.value ? spanWords(props.value.from, props.value.to) : nameOf(props.value.preset);

  // A filter that is not set says all of it in its own words.
  const hasLabel = !props.hideLabel && !isUnfiltered && !(isNone && all !== undefined) && (props.kind !== "many" || props.all !== undefined);

  // Steady, every choice is there unseen, and the widest sets the width.
  const before = props.hideLabel || (props.kind === "many" && props.noun !== undefined) ? "" : `${props.label} `;
  const widths = props.steady ? options.map((o) => before + o.label + (o.tag ? ` ${o.tag.label}  ` : "")) : [];
  if (all !== undefined) widths.push(all);
  if (props.kind === "many" && props.noun !== undefined) widths.push(`${options.length} ${props.noun}`);

  const type = (words: string, rest?: number) => {
    setQuery(words);
    setActive(0);
    setDrawn(NONE_DRAWN);
    setHasMoved(false);
    if (load) loader.find(words.trim(), load, rest);
  };
  const open = () => {
    type("");
    setActive(Math.max(0, pickerRows({ options, found: null, words: "", picked, all, custom: props.kind === "range" ? { isSelected: isCustomValue } : undefined }).findIndex((r) => r.isSelected)));
    setIsCustom(isCustomValue);
    if (props.kind === "range" && "from" in props.value) setSpan(spanParts(props.value.from, props.value.to));
    setIsOpen(true);
  };
  const close = (isReturningFocus: boolean) => {
    loader.stop();
    setIsOpen(false);
    if (isReturningFocus) moveFocus(trigger);
  };

  // The month is drawn at the end of the page but belongs after the list: Tab goes on into it, and out of it to what follows
  // the picker. Shift Tab goes back to the list.
  const enterCustom = () => document.getElementById(listId)?.parentElement?.querySelector<HTMLElement>(`.interspan-calendar-days [tabindex="0"]`)?.focus({ preventScroll: true });
  const leaveCustom = (e: KeyboardEvent<HTMLElement>) => {
    if (!isTabOut(e, e.currentTarget)) return;
    if (e.shiftKey) e.preventDefault();
    trigger?.focus({ preventScroll: true });
    if (!e.shiftKey) close(false);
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
    clearError();
    if (props.kind === "one") {
      setOne(row.key);
      close(true);
    } else if (props.kind === "many") {
      if (row.kind === "all") props.onChange([]);
      else props.onChange(row.isSelected ? props.value.filter((v) => v !== row.key) : [...props.value, row.key]);
    } else if (row.kind === "custom") {
      setIsCustom(true);
      requestAnimationFrame(enterCustom);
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
      if (trigger?.contains(target) || panel.current?.contains(target)) return;
      spendPress(e);
      close(false);
    };
    addEventListener("pointerdown", onPress, true);
    return () => removeEventListener("pointerdown", onPress, true);
  });
  // A searchable list takes the keys in its search line; any other list leaves focus on the picker.
  useEffect(() => {
    if (isOpen && isSearchable) search.current?.focus({ preventScroll: true });
  }, [isOpen, isSearchable]);
  // Before the paint, so rows added above never move the ones in view.
  useLayoutEffect(() => {
    if (isOpen && list.current) keepPlace(list.current, drawn.from);
  }, [isOpen, drawn, keepPlace]);
  // The active row stays in view as the arrows move it, and as typing changes the rows around it.
  useEffect(() => {
    if (isOpen) panel.current?.querySelector(`[data-index="${at}"]`)?.scrollIntoView({ block: "nearest" });
  }, [isOpen, at, query, panel]);

  const { mode, container } = floatingHost(trigger, isOpen);

  const onKeyDown = (e: KeyboardEvent) => {
    if (isComposing(e.nativeEvent)) return;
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
    } else if (e.key === "Tab" && isCustom && !e.shiftKey) {
      e.preventDefault();
      enterCustom();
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
        onKeyDown={leaveCustom}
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
            {time(say("From"), "fromTime")}
            {time(say("To"), "toTime")}
          </div>
        ) : null}
        {zone ? <p className="interspan-picker-zone">{say("Times in {zone}", { zone })}</p> : null}
        {wrong ? (
          <p className="interspan-picker-wrong" role="alert">
            {wrong}
          </p>
        ) : null}
        <button className="interspan-button" data-size="small" data-variant="secondary" type="submit" disabled={!isWhole || Boolean(wrong)}>
          <span className="interspan-button-label">{say("Apply")}</span>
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
      aria-setsize={isPart ? rows.length : undefined}
      aria-posinset={isPart ? index + 1 : undefined}
      data-active={flag(index === at)}
      data-kind={row.kind}
      onPointerMove={(e) => {
        // A finger scrolls the list: the row under it is not picked out, which would move the list under the drag.
        if (index === at || e.pointerType === "touch") return;
        setHasMoved(true);
        setActive(index);
      }}
      onClick={() => choose(row)}
    >
      <span className="interspan-picker-option-label">
        {/* What picks none is no option among them: it has no mark, and starts on the edge theirs do. */}
        {hasIcons && row.kind !== "all" ? (
          <span className="interspan-picker-icon" aria-hidden="true">
            {row.icon}
          </span>
        ) : null}
        {row.note ? (
          <span className="interspan-picker-words">
            <span className="interspan-picker-tagged"><span className="interspan-picker-name">{row.label}</span><AfterName tag={row.tag} /></span>
            <span className="interspan-picker-note">{row.note}</span>
          </span>
        ) : (
          <>
            <span className="interspan-picker-name">{row.label}</span>
            <AfterName tag={row.tag} />
          </>
        )}
      </span>
      {row.count === undefined ? null : <span className="interspan-picker-count">{countWords(row.count)}</span>}
      <span className="interspan-picker-tick" aria-hidden="true" />
    </div>
  );

  const clear = () => {
    if (props.kind === "one") setOne("");
    else if (props.kind === "many") props.onChange([]);
    close(true);
  };
  const markOf = (mark: ReactNode) =>
    mark ? (
      <span className="interspan-button-icon" data-side="left" aria-hidden="true">
        {mark}
      </span>
    ) : null;
  const face = (
    <>
      {markOf(shownIcon)}
      <span className="interspan-button-label">
        {hasLabel ? <span className="interspan-picker-label">{props.label} </span> : null}
        {shown}
      </span>
      <AfterName tag={shownTag} />
    </>
  );
  const button = (
    <button {...passThrough(props)} {...opener} className="interspan-button interspan-picker" data-size="small" data-variant={props.icon ? "plain" : (props.variant ?? "secondary")} data-icon-only={flag(props.icon !== undefined)} data-open={flag(isOpen)} aria-label={props.label}>
      {props.icon ? (
        <span className="interspan-button-icon" data-side="only" aria-hidden="true">
          {props.icon}
        </span>
      ) : (
        <>
          {props.steady ? (
            <span className="interspan-picker-steady">
              <span className="interspan-picker-face">{face}</span>
              <span className="interspan-picker-face" data-sizer="" aria-hidden="true">
                {markOf(options.find((o) => o.icon)?.icon)}
                <span className="interspan-picker-widths">
                  {widths.map((words, i) => (
                    <span key={i} data-words={words} />
                  ))}
                </span>
              </span>
            </span>
          ) : (
            face
          )}
          <span className="interspan-picker-arrow" aria-hidden="true" />
        </>
      )}
    </button>
  );

  return (
    <>
      {isField ? (
        <div className="interspan-field" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)} data-invalid={flag(!!error)} data-fill={flag(props.fill)}>
          <label htmlFor={id} className={props.hideLabel ? "interspan-visually-hidden" : undefined}>
            {props.label}
          </label>
          <button {...passThrough(props)} {...opener} id={id} onBlur={() => props.onBlur?.()} className="interspan-field-date" data-empty={isUnfiltered ? "" : undefined} aria-invalid={error ? true : undefined} aria-describedby={describedBy(props, error ? `${id}-error` : props.hint ? `${id}-hint` : undefined)}>
            <span className="interspan-picker-chosen">
              {shownIcon ? (
                <span className="interspan-picker-icon" aria-hidden="true">
                  {shownIcon}
                </span>
              ) : null}
              <span>{shown}</span>
              <AfterName tag={shownTag} />
            </span>
          </button>
          <span hidden>
            {/* Text, not hidden: a browser checks no hidden input, so a required one would never be asked for. */}
            <input name={props.name} value={one} required={props.required && !props.disabled} onChange={() => {}} onInvalid={(e) => onInvalid(e, trigger)} />
          </span>
          {error ? (
            <p className="interspan-field-error" id={`${id}-error`} role="alert">
              {error}
            </p>
          ) : props.hint ? (
            <p className="interspan-field-hint" id={`${id}-hint`}>
              {props.hint}
            </p>
          ) : null}
        </div>
      ) : props.kind !== "range" && props.all !== undefined && !props.icon && !props.steady ? (
        <Clearable label={props.label} size="small" variant={props.variant === "plain" ? "plain" : "secondary"} disabled={props.disabled} onClear={isNone ? undefined : clear}>
          {button}
        </Clearable>
      ) : (
        button
      )}
      {container
        ? createPortal(
            <div ref={panel} popover="manual" className="interspan interspan-picker-panel" data-mode={mode} data-width={load ? "panel" : undefined} onKeyDown={(e) => e.key === "Escape" && !isComposing(e.nativeEvent) && close(true)}>
              {isSearchable ? (
                <div className="interspan-picker-find" data-loading={flag(loaded.status === "loading")}>
                  <input
                    ref={search}
                    className="interspan-picker-search"
                    type="search"
                    placeholder={props.searchFor ?? say("Search")}
                    aria-label={say("Search {label}", { label: props.label.toLowerCase() })}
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
                ref={list}
                className="interspan-picker-list interspan-scroll"
                data-axis="y"
                id={listId}
                role="listbox"
                aria-label={props.label}
                aria-multiselectable={props.kind === "many" || undefined}
                aria-busy={loaded.status === "loading" || undefined}
                // A press on a row keeps focus where the keys go.
                onMouseDown={(e) => e.preventDefault()}
                onScroll={(e) => isPart && setDrawn(drawnOnScroll(drawn, e.currentTarget, matches))}
              >
                {sizer ? (
                  <div className="interspan-picker-option" data-sizer="" aria-hidden="true">
                    <span className="interspan-picker-option-label">
                      {hasIcons ? <span className="interspan-picker-icon" /> : null}
                      {(sizer.note?.length ?? 0) > sizer.label.length ? sizer.note : sizer.label}
                    </span>
                    {sizer.count === undefined ? null : <span className="interspan-picker-count">{countWords(sizer.count)}</span>}
                    <span className="interspan-picker-tick" />
                  </div>
                ) : null}
                {pickerParts(rows.slice(drawn.from, drawn.to), drawn.from).map((part, n) =>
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
          {say("Could not search.")}{" "}
          <button type="button" className="interspan-picker-retry" onClick={props.onRetry}>
            {say("Try again")}
          </button>
        </>
      ) : props.status === "loading" ? (
        "\u00a0"
      ) : props.isIdle ? (
        say("Type to search")
      ) : (
        say("No matches")
      )}
    </p>
  );
}
