import { createEffect, createMemo, createSignal, createUniqueId, For, on, onCleanup, Show, type JSX } from "solid-js";
import { Portal } from "solid-js/web";
import { Calendar } from "./calendar";
import { Clearable } from "./clearable";
import { ScrollThumb } from "./scroll-thumb";
import { describedBy, flag, passThrough, type ControlPassThroughProps } from "./flag";
import { createPlacement, floatingHost } from "./float";
import { moveFocus } from "./keyboard";
import { isTabOut } from "./tab-stops";
import { optionLoader, type Loaded } from "./option-loader";
import { countWords, manyWords, pickerParts, pickerRows, type PickerRow } from "./picker-rows";
import { onFormReset, ownValue, type OwnValue } from "./own-value";
import { isComposing, spendPress } from "./press";
import { validity } from "./validity";
import { pickEnd, spanParts, spanWords } from "./picker-span";
import { AfterName, type NameTag } from "./badge";
import { say } from "./words";
import { drawnAround, drawnOnScroll, NONE_DRAWN, placeKeeper, widest, type Drawn } from "./picker-window";

/** `icon`: a mark before the label in the list, as a provider's logo, and before the choice once it is picked. */
export type PickerOption = {
  value: string;
  label: string;
  icon?: JSX.Element;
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
  action?: { name: string; icon?: JSX.Element; onSelect: () => void };
};
type InToolbar = {
  /** plain: the choice and its arrow with no fill, for a choice made in a table's row or a sidebar. */
  variant?: "secondary" | "plain";
  /** Closed, it is as wide as its longest choice, so nothing beside it moves when another is picked. Then its first row clears it, not a cross. For a short list. */
  steady?: boolean;
  /** A mark alone in place of the words, on a plain square button, where the choice already stands beside it: a breadcrumb's name. */
  icon?: JSX.Element;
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
  const id = createUniqueId();
  const listId = `${id}-list`;
  const [trigger, setTrigger] = createSignal<HTMLButtonElement>();
  let search: HTMLInputElement | undefined;
  let list: HTMLDivElement | undefined;
  const [isOpen, setIsOpen] = createSignal(false);
  const [panel, setPanel] = createPlacement(isOpen, trigger, "bottom", !props.icon);
  const [active, setActive] = createSignal(0);
  // The step at the foot is never what a first Enter takes: someone has to move to it.
  const [hasMoved, setHasMoved] = createSignal(false);
  const [query, setQuery] = createSignal("");
  const [isCustom, setIsCustom] = createSignal(false);
  const [span, setSpan] = createSignal(spanParts("", ""));
  const [loaded, setLoaded] = createSignal<Loaded<PickerOption>>({ status: "idle", options: null });
  const loader = optionLoader<PickerOption>((now) => setLoaded(now));
  // What was picked from a search, which the page's own options may never hold.
  const [found, setFound] = createSignal<readonly PickerOption[]>([]);
  onCleanup(() => loader.stop());
  const { error, onInvalid, clear: clearError } = validity(() => props.name, () => props.error);
  const [one, setOne] = ownValue<string>(
    {
      get value() { return props.kind === "one" ? props.value : undefined; },
      get defaultValue() { return props.kind === "one" ? props.defaultValue : undefined; },
      onChange: (value) => props.kind === "one" && props.onChange?.(value),
    },
    "",
  );
  onFormReset(trigger, () => props.kind === "one" && props.value === undefined && setOne(props.defaultValue ?? ""));

  const own = () => (props.kind === "range" ? props.presets : props.options);
  const load = () => (props.kind === "range" ? undefined : props.load);
  const allowsTyped = () => props.kind === "one" && props.allowTyped;
  const picked = () => (props.kind === "one" ? [one()] : props.kind === "many" ? props.value : "preset" in props.value ? [props.value.preset] : []);
  const options = () => {
    const known = (props.kind !== "range" && props.chosen) || [];
    const more = [...found(), ...known.filter((k) => !found().some((f) => f.value === k.value))];
    return [...own(), ...more.filter((f) => picked().includes(f.value) && !own().some((o) => o.value === f.value))];
  };
  const isCustomValue = () => props.kind === "range" && "from" in props.value;
  const isSearchable = () => props.kind !== "range" && (load() !== undefined || allowsTyped() || own().length >= SEARCH_FROM);
  // What it says while nothing is picked, and its first row.
  const all = () => (props.kind === "many" ? (props.all ?? say("All {noun}", { noun: props.noun })) : props.kind === "one" ? props.all : undefined);
  const isNone = () => (props.kind === "one" && one() === "") || (props.kind === "many" && props.value.length === 0);
  const rows = createMemo(() =>
    pickerRows({
      options: options(),
      found: loaded().options,
      words: query(),
      picked: picked(),
      all: all(),
      allowTyped: allowsTyped(),
      custom: props.kind === "range" ? { isSelected: isCustomValue() } : undefined,
      action: props.action,
    }),
  );
  // When one option has a mark, every row keeps its room, so labels start on one edge whether a row has a mark or not.
  const hasIcons = () => rows().some((row) => row.icon);
  const last = () => rows().length - 1;
  const at = () => (rows()[Math.min(active(), last())]?.kind === "action" && !hasMoved() ? -1 : Math.min(active(), last()));
  const step = () => (rows()[last()]?.kind === "action" ? rows()[last()] : undefined);
  const matches = () => rows().length - (step() ? 1 : 0);
  // Of a long list only the rows around the one in focus are drawn (picker-window.ts).
  const [asked, setAsked] = createSignal(NONE_DRAWN);
  let answered = NONE_DRAWN;
  const drawn = createMemo<Drawn>((before) => {
    // What a scroll or a new search asks for is taken once; after that the list goes on from what it drew.
    const now = asked() === answered ? before : asked();
    answered = asked();
    return isOpen() ? drawnAround(now, at(), matches()) : NONE_DRAWN;
  }, NONE_DRAWN);
  const isPart = () => drawn().to - drawn().from < matches();
  const sizer = createMemo(() => (isPart() && isOpen() && !load() ? widest(rows()) : undefined));
  const keepPlace = placeKeeper();

  const nameOf = (value: string) => options().find((o) => o.value === value)?.label ?? value;
  const isField = () => props.variant === "field";
  // A field whose list has an option for nothing, "No project", shows that option.
  const isUnfiltered = () => props.kind === "one" && one() === "" && all() === undefined && !(isField() && options().some((o) => o.value === ""));
  // A mark is a node, and a node stands in one place: the closed picker shows a copy, so the open list keeps its own.
  // One mark can stand in the list and on the button at once, so the button takes a copy.
  const copyOf = (mark: JSX.Element) => (typeof Node !== "undefined" && mark instanceof Node ? mark.cloneNode(true) : mark);
  const only = () => {
    const value = props.kind === "one" && !isNone() ? one() : props.kind === "many" && props.value.length === 1 ? props.value[0] : undefined;
    return value === undefined ? undefined : options().find((o) => o.value === value);
  };
  const shownIcon = () => copyOf(only()?.icon);
  const shownTag = () => only()?.tag;
  // A filter that is not set says all of it in its own words.
  const hasLabel = () => !props.hideLabel && !isUnfiltered() && !(isNone() && all() !== undefined) && (props.kind !== "many" || props.all !== undefined);
  const shown = () => {
    const none = all();
    if (isNone() && none !== undefined) return none;
    if (isUnfiltered()) return isField() ? (props.placeholder ?? say("Choose")) : props.label;
    if (props.kind === "one") return nameOf(one());
    if (props.kind === "many") return manyWords(props.value.map(nameOf), props.noun);
    const value = props.value;
    return "from" in value ? spanWords(value.from, value.to) : nameOf(value.preset);
  };

  // Steady, every choice is there unseen, and the widest sets the width.
  const widths = () => {
    const before = props.hideLabel || (props.kind === "many" && props.noun !== undefined) ? "" : `${props.label} `;
    return [...options().map((o) => before + o.label + (o.tag ? ` ${o.tag.label}  ` : "")), all() ?? "", ...(props.kind === "many" && props.noun !== undefined ? [`${options().length} ${props.noun}`] : [])];
  };

  const type = (words: string, rest?: number) => {
    setQuery(words);
    setActive(0);
    setAsked({ ...NONE_DRAWN });
    setHasMoved(false);
    const find = load();
    if (find) loader.find(words.trim(), find, rest);
  };
  const open = () => {
    type("");
    setActive(Math.max(0, rows().findIndex((r) => r.isSelected)));
    setIsCustom(isCustomValue());
    if (props.kind === "range" && "from" in props.value) setSpan(spanParts(props.value.from, props.value.to));
    setIsOpen(true);
  };
  const close = (isReturningFocus: boolean) => {
    loader.stop();
    setIsOpen(false);
    if (isReturningFocus) moveFocus(trigger());
  };

  // The month is drawn at the end of the page but belongs after the list: Tab goes on into it, and out of it to what follows
  // the picker. Shift Tab goes back to the list.
  const enterCustom = () => document.getElementById(listId)?.parentElement?.querySelector<HTMLElement>(`.interspan-calendar-days [tabindex="0"]`)?.focus({ preventScroll: true });
  const leaveCustom = (e: KeyboardEvent & { currentTarget: HTMLElement }) => {
    if (!isTabOut(e, e.currentTarget)) return;
    if (e.shiftKey) e.preventDefault();
    trigger()?.focus({ preventScroll: true });
    if (!e.shiftKey) close(false);
  };

  const choose = (row: PickerRow<JSX.Element> | undefined) => {
    if (!row) return;
    if (row.kind === "action") {
      close(true);
      props.action?.onSelect();
      return;
    }
    const option = loaded().options?.find((o) => o.value === row.key);
    if (option) setFound([...found().filter((f) => f.value !== option.value), option]);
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
  createEffect(() => {
    if (!isOpen()) return;
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node;
      if (trigger()?.contains(target) || panel()?.contains(target)) return;
      spendPress(e);
      close(false);
    };
    addEventListener("pointerdown", onPress, true);
    onCleanup(() => removeEventListener("pointerdown", onPress, true));
  });
  // A searchable list takes the keys in its search line; any other list leaves focus on the picker.
  createEffect(() => {
    // After the panel is in the page: opened again, it is made and mounted in one pass, and takes no focus before that.
    if (isOpen() && isSearchable() && panel()) queueMicrotask(() => search?.focus({ preventScroll: true }));
  });
  // Before the paint, so rows added above never move the ones in view.
  createEffect(
    on([drawn, isOpen, panel], ([now, isOpenNow]) => {
      if (isOpenNow && list) keepPlace(list, now.from);
    }),
  );
  // The active row stays in view as the arrows move it, and as typing changes the rows around it.
  createEffect(
    on([at, isOpen, panel, query], ([index, isOpenNow, el]) => {
      if (isOpenNow) el?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
    }),
  );

  const host = () => floatingHost(trigger(), isOpen());

  const onKeyDown = (e: KeyboardEvent) => {
    if (isComposing(e)) return;
    if (!isOpen()) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }
    const move = (to: number) => {
      e.preventDefault();
      const next = Math.min(Math.max(0, to), last());
      setHasMoved(true);
      setActive(next);
    };
    if (e.key === "ArrowDown") move(at() + 1);
    else if (e.key === "ArrowUp") move(at() - 1);
    else if (e.key === "Home" && !isSearchable()) move(0);
    else if (e.key === "End" && !isSearchable()) move(last());
    else if (e.key === "Enter") {
      e.preventDefault();
      if (at() < 0 && loaded().status === "failed") type(query(), 0);
      else choose(rows()[at()]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab" && isCustom() && !e.shiftKey) {
      e.preventDefault();
      enterCustom();
    } else if (e.key === "Tab") close(false);
  };

  const activeId = () => (isOpen() && rows()[at()] ? `${id}-row-${at()}` : undefined);

  const Custom = (range: { of: Range }) => {
    const byHour = () => range.of.by === "hour";
    const value = () => {
      const { from, to, fromTime, toTime } = span();
      return byHour() ? { from: `${from}T${fromTime}`, to: `${to}T${toTime}` } : { from, to };
    };
    const isWhole = () => {
      const { from, to, fromTime, toTime } = span();
      return from !== "" && to !== "" && value().from <= value().to && (!byHour() || (fromTime !== "" && toTime !== "" && value().from < value().to));
    };
    const wrong = () => (isWhole() ? range.of.validate?.(value()) : null);
    const Time = (end: { name: string; at: "fromTime" | "toTime" }) => (
      <label class="interspan-picker-time">
        <span>{end.name}</span>
        <input type="time" value={span()[end.at]} required onInput={(e) => setSpan({ ...span(), [end.at]: e.currentTarget.value })} />
      </label>
    );
    return (
      <form
        class="interspan-picker-custom"
        onKeyDown={leaveCustom}
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          if (!isWhole() || wrong()) return;
          range.of.onChange(value());
          close(true);
        }}
      >
        <Calendar from={span().from} to={span().to} max={range.of.latest} onPick={(day) => setSpan({ ...span(), ...pickEnd(day, span().from, span().to) })} />
        <Show when={byHour()}>
          <div class="interspan-picker-times">
            <Time name={say("From")} at="fromTime" />
            <Time name={say("To")} at="toTime" />
          </div>
        </Show>
        <Show when={range.of.zone}>
          <p class="interspan-picker-zone">{say("Times in {zone}", { zone: range.of.zone ?? "" })}</p>
        </Show>
        <Show when={wrong()}>
          <p class="interspan-picker-wrong" role="alert">
            {wrong()}
          </p>
        </Show>
        <button class="interspan-button" data-size="small" data-variant="secondary" type="submit" disabled={!isWhole() || Boolean(wrong())}>
          <span class="interspan-button-label">{say("Apply")}</span>
        </button>
      </form>
    );
  };

  const OptionRow = (r: { row: PickerRow<JSX.Element>; index: number }) => (
    <div
      id={`${id}-row-${r.index}`}
      data-index={r.index}
      class="interspan-picker-option"
      role="option"
      aria-selected={r.row.isSelected}
      aria-setsize={isPart() ? rows().length : undefined}
      aria-posinset={isPart() ? r.index + 1 : undefined}
      data-active={flag(r.index === at())}
      data-kind={r.row.kind}
      onPointerMove={(e) => {
        // A finger scrolls the list: the row under it is not picked out, which would move the list under the drag.
        if (r.index === at() || e.pointerType === "touch") return;
        setHasMoved(true);
        setActive(r.index);
      }}
      onClick={() => choose(r.row)}
    >
      <span class="interspan-picker-option-label">
        {/* What picks none is no option among them: it has no mark, and starts on the edge theirs do. */}
        <Show when={hasIcons() && r.row.kind !== "all"}>
          <span class="interspan-picker-icon" aria-hidden="true">
            {r.row.icon}
          </span>
        </Show>
        <Show when={r.row.note} fallback={<><span class="interspan-picker-name">{r.row.label}</span><AfterName tag={r.row.tag} /></>}>
          <span class="interspan-picker-words">
            <span class="interspan-picker-tagged"><span class="interspan-picker-name">{r.row.label}</span><AfterName tag={r.row.tag} /></span>
            <span class="interspan-picker-note">{r.row.note}</span>
          </span>
        </Show>
      </span>
      <Show when={r.row.count !== undefined}>
        <span class="interspan-picker-count">{countWords(r.row.count ?? 0)}</span>
      </Show>
      <span class="interspan-picker-tick" aria-hidden="true" />
    </div>
  );

  // What the button is, whichever box it is drawn in.
  const opener = {
    type: "button" as const,
    role: "combobox" as const,
    "aria-haspopup": "listbox" as const,
    get "aria-expanded"() {
      return isOpen();
    },
    get "aria-controls"() {
      return isOpen() ? listId : undefined;
    },
    get "aria-activedescendant"() {
      return isSearchable() ? undefined : activeId();
    },
    get disabled() {
      return props.disabled;
    },
    onClick: () => (isOpen() ? close(false) : open()),
    onKeyDown,
  };

  const isFilter = () => props.kind !== "range" && props.all !== undefined && !props.icon && !props.steady;
  const clear = () => {
    if (props.kind === "one") setOne("");
    else if (props.kind === "many") props.onChange([]);
    close(true);
  };
  const Face = () => (
    <>
      <Show when={shownIcon()}>
        <span class="interspan-button-icon" data-side="left" aria-hidden="true">
          {shownIcon()}
        </span>
      </Show>
      <span class="interspan-button-label">
        <Show when={hasLabel()}>
          <span class="interspan-picker-label">{props.label} </span>
        </Show>
        {shown()}
      </span>
      <AfterName tag={shownTag()} />
    </>
  );
  const Button = () => (
    <button {...passThrough(props)} {...opener} ref={setTrigger} class="interspan-button interspan-picker" data-size="small" data-variant={props.icon ? "plain" : (props.variant ?? "secondary")} data-icon-only={flag(props.icon !== undefined)} data-open={flag(isOpen())} aria-label={props.label}>
      <Show
        when={props.icon}
        fallback={
          <>
            <Show when={props.steady} fallback={<Face />}>
              <span class="interspan-picker-steady">
                <span class="interspan-picker-face">
                  <Face />
                </span>
                <span class="interspan-picker-face" data-sizer="" aria-hidden="true">
                  <Show when={options().find((o) => o.icon)}>
                    {(marked) => (
                      <span class="interspan-button-icon" data-side="left" aria-hidden="true">
                        {copyOf(marked().icon)}
                      </span>
                    )}
                  </Show>
                  <span class="interspan-picker-widths">
                    <For each={widths()}>{(words) => <span data-words={words} />}</For>
                  </span>
                </span>
              </span>
            </Show>
            <span class="interspan-picker-arrow" aria-hidden="true" />
          </>
        }
      >
        <span class="interspan-button-icon" data-side="only" aria-hidden="true">
          {props.icon}
        </span>
      </Show>
    </button>
  );

  return (
    <>
      <Show
        when={isField()}
        fallback={
          <Show when={isFilter()} fallback={<Button />}>
            <Clearable label={props.label} size="small" variant={props.variant === "plain" ? "plain" : "secondary"} disabled={props.disabled} onClear={isNone() ? undefined : clear}>
              <Button />
            </Clearable>
          </Show>
        }
      >
        <div class="interspan-field" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)} data-invalid={flag(!!error())} data-fill={flag(props.fill)}>
          <label for={id} class={props.hideLabel ? "interspan-visually-hidden" : undefined}>
            {props.label}
          </label>
          <button {...passThrough(props)} {...opener} ref={setTrigger} id={id} onBlur={() => props.onBlur?.()} class="interspan-field-date" data-empty={isUnfiltered() ? "" : undefined} aria-invalid={error() ? true : undefined} aria-describedby={describedBy(props, error() ? `${id}-error` : props.hint ? `${id}-hint` : undefined)}>
            <span class="interspan-picker-chosen">
              <Show when={shownIcon()}>
                <span class="interspan-picker-icon" aria-hidden="true">
                  {shownIcon()}
                </span>
              </Show>
              <span>{shown()}</span>
              <AfterName tag={shownTag()} />
            </span>
          </button>
          <span hidden>
            {/* Text, not hidden: a browser checks no hidden input, so a required one would never be asked for. */}
            <input name={props.name} attr:value={one()} required={props.required && !props.disabled} onInvalid={(e) => onInvalid(e, trigger())} />
          </span>
          <Show when={error()}>
            <p class="interspan-field-error" id={`${id}-error`} role="alert">
              {error()}
            </p>
          </Show>
          <Show when={!error() && props.hint}>
            <p class="interspan-field-hint" id={`${id}-hint`}>
              {props.hint}
            </p>
          </Show>
        </div>
      </Show>
      <Show when={host().container}>
        {(container) => (
          <Portal mount={container()}>
            <div ref={setPanel} popover="manual" class="interspan interspan-picker-panel" data-mode={host().mode} data-width={load() ? "panel" : undefined} onKeyDown={(e) => e.key === "Escape" && !isComposing(e) && close(true)}>
              <Show when={isSearchable()}>
                <div class="interspan-picker-find" data-loading={flag(loaded().status === "loading")}>
                  <input
                    ref={search}
                    class="interspan-picker-search"
                    type="search"
                    placeholder={(props.kind !== "range" && props.searchFor) || say("Search")}
                    aria-label={say("Search {label}", { label: props.label.toLowerCase() })}
                    role="combobox"
                    aria-expanded={true}
                    aria-controls={listId}
                    aria-activedescendant={activeId()}
                    autocomplete="off"
                    spellcheck={false}
                    value={query()}
                    onInput={(e) => type(e.currentTarget.value)}
                    onKeyDown={onKeyDown}
                  />
                </div>
              </Show>
              <div
                ref={list}
                class="interspan-picker-list interspan-scroll"
                data-axis="y"
                id={listId}
                role="listbox"
                aria-label={props.label}
                aria-multiselectable={props.kind === "many" || undefined}
                aria-busy={loaded().status === "loading" || undefined}
                // A press on a row keeps focus where the keys go.
                onMouseDown={(e) => e.preventDefault()}
                onScroll={(e) => isPart() && setAsked(drawnOnScroll(drawn(), e.currentTarget, matches()))}
              >
                <Show when={sizer()}>
                  {(row) => (
                    <div class="interspan-picker-option" data-sizer="" aria-hidden="true">
                      <span class="interspan-picker-option-label">
                        <Show when={hasIcons()}>
                          <span class="interspan-picker-icon" />
                        </Show>
                        {(row().note?.length ?? 0) > row().label.length ? row().note : row().label}
                      </span>
                      <Show when={row().count !== undefined}>
                        <span class="interspan-picker-count">{countWords(row().count ?? 0)}</span>
                      </Show>
                      <span class="interspan-picker-tick" />
                    </div>
                  )}
                </Show>
                <For each={pickerParts(rows().slice(drawn().from, drawn().to), drawn().from)}>
                  {(part, n) => (
                    <Show when={part.name} fallback={<For each={part.rows}>{(r) => <OptionRow {...r} />}</For>}>
                      <div role="group" aria-label={part.name}>
                        <p class="interspan-picker-group" data-divider={flag(n() > 0)} aria-hidden="true">
                          {part.name}
                        </p>
                        <For each={part.rows}>{(r) => <OptionRow {...r} />}</For>
                      </div>
                    </Show>
                  )}
                </For>
                <Show when={matches() === 0}>
                  <PickerState status={loaded().status} isIdle={!query()} onRetry={() => type(query(), 0)} />
                </Show>
                <Show when={step()}>{(row) => <OptionRow row={row()} index={last()} />}</Show>
              </div>
              <ScrollThumb axis="y" />
              <Show when={props.kind === "range" && isCustom() && props}>{(range) => <Custom of={range() as Range} />}</Show>
            </div>
          </Portal>
        )}
      </Show>
    </>
  );
}

/** What stands where the rows would when there are none: the room of one row while it looks, then why there is nothing. */
function PickerState(props: { status: Loaded<PickerOption>["status"]; isIdle: boolean; onRetry: () => void }) {
  return (
    <p class="interspan-picker-none" role="status">
      <Show when={props.status === "failed"} fallback={props.status === "loading" ? "\u00a0" : props.isIdle ? say("Type to search") : say("No matches")}>
        {say("Could not search.")}{" "}
        <button type="button" class="interspan-picker-retry" onClick={() => props.onRetry()}>
          {say("Try again")}
        </button>
      </Show>
    </p>
  );
}
