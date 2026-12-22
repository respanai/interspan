import { createEffect, createMemo, createSignal, createUniqueId, For, onCleanup, Show, type JSX } from "solid-js";
import { Portal } from "solid-js/web";
import { Calendar } from "./calendar";
import { ScrollThumb } from "./scroll-thumb";
import { flag } from "./flag";
import { createPlacement, floatingHost } from "./float";

/** `icon`: a mark before the label in the list, as a provider's logo, and before the choice once it is picked. */
export type PickerOption = { value: string; label: string; icon?: JSX.Element };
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
  icon?: JSX.Element;
  isSelected: boolean;
  /** kind scope: the list the row is in, that list's name, and whether the name stands over this row. */
  layer?: ScopeLayer;
  list?: string;
  isFirst?: boolean;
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
  return (
    <Show
      when={scopeLists(props.scope).length > 0}
      fallback={
        <div class="interspan-scope">
          <ScopeNames scope={props.scope} />
        </div>
      }
    >
      <PickerControl kind="scope" label="Project" scope={props.scope} disabled={props.scope.pending} />
    </Show>
  );
}

function ScopeNames(props: { scope: ProjectScope }) {
  return (
    <span class="interspan-scope-names">
      <span class="interspan-scope-workspace">{nameIn(props.scope.workspace)}</span>
      <span class="interspan-scope-project">{nameIn(props.scope.project)}</span>
    </span>
  );
}

function PickerControl(props: Common & (One | Many | Range | Scope)) {
  const id = createUniqueId();
  const listId = `${id}-list`;
  const [trigger, setTrigger] = createSignal<HTMLButtonElement>();
  let search: HTMLInputElement | undefined;
  const [isOpen, setIsOpen] = createSignal(false);
  const [panel, setPanel] = createPlacement(isOpen, trigger, "bottom", true);
  const [active, setActive] = createSignal(0);
  const [query, setQuery] = createSignal("");
  const [isCustom, setIsCustom] = createSignal(false);
  const [from, setFrom] = createSignal("");
  const [to, setTo] = createSignal("");

  const lists = () => (props.kind === "scope" ? scopeLists(props.scope) : []);
  const options = (): PickerOption[] => (props.kind === "scope" ? [] : props.kind === "range" ? props.presets : props.options);
  const isCustomValue = () => props.kind === "range" && "from" in props.value;
  const isSearchable = () => props.kind !== "range" && options().length + lists().reduce((n, l) => n + l.layer.items.length, 0) >= SEARCH_FROM;
  // When one option has a mark, every row keeps its room, so labels start on one edge whether a row has a mark or not.
  const hasIcons = () => options().some((o) => o.icon);

  const rows = createMemo(() => {
    const words = query().trim().toLowerCase();
    const list: Row[] = [];
    if (props.kind === "many" && !words) list.push({ key: "", label: `All ${props.noun}`, isSelected: props.value.length === 0 });
    for (const option of options()) {
      if (words && !option.label.toLowerCase().includes(words)) continue;
      const isSelected =
        props.kind === "one"
          ? props.value === option.value
          : props.kind === "many"
            ? props.value.includes(option.value)
            : props.kind === "range" && "preset" in props.value && props.value.preset === option.value;
      list.push({ key: option.value, label: option.label, icon: option.icon, isSelected });
    }
    if (props.kind === "range") list.push({ key: "custom", label: "Custom", isSelected: isCustomValue() });
    for (const { name, layer } of lists())
      layer.items
        .filter((i) => i.name.toLowerCase().includes(words))
        .forEach((i, at) => list.push({ key: i.id, label: i.name, isSelected: i.id === layer.current, layer, list: lists().length > 1 ? name : undefined, isFirst: at === 0 }));
    return list;
  });

  const isUnfiltered = () => props.kind === "one" && props.value === "" && options().some((o) => o.value === "");
  // A mark is a node, and a node stands in one place: the closed picker shows a copy, so the open list keeps its own.
  const shownIcon = () => {
    const mark = props.kind === "one" && !isUnfiltered() ? options().find((o) => o.value === props.value)?.icon : undefined;
    return typeof Node !== "undefined" && mark instanceof Node ? mark.cloneNode(true) : mark;
  };
  const shown = () => {
    if (isUnfiltered()) return props.label;
    if (props.kind === "one") return options().find((o) => o.value === props.value)?.label ?? "";
    if (props.kind === "many") {
      const value = props.value;
      return value.length === 0 ? `All ${props.noun}` : value.length === 1 ? (options().find((o) => o.value === value[0])?.label ?? "") : `${value.length} ${props.noun}`;
    }
    if (props.kind === "scope") return "";
    const value = props.value;
    return "from" in value ? `${formatDay(value.from)} to ${formatDay(value.to)}` : (options().find((o) => o.value === value.preset)?.label ?? "");
  };

  const open = () => {
    setQuery("");
    setActive(Math.max(0, rows().findIndex((r) => r.isSelected)));
    setIsCustom(isCustomValue());
    if (props.kind === "range" && "from" in props.value) {
      setFrom(props.value.from);
      setTo(props.value.to);
    }
    setIsOpen(true);
  };
  const close = (isReturningFocus: boolean) => {
    setIsOpen(false);
    if (isReturningFocus) trigger()?.focus({ preventScroll: true });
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
  createEffect(() => {
    if (!isOpen()) return;
    const onPress = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!trigger()?.contains(target) && !panel()?.contains(target)) close(false);
    };
    addEventListener("pointerdown", onPress, true);
    onCleanup(() => removeEventListener("pointerdown", onPress, true));
  });
  // A searchable list takes the keys in its search line; any other list leaves focus on the picker.
  createEffect(() => {
    if (isOpen() && isSearchable() && panel()) search?.focus({ preventScroll: true });
  });
  // The active row stays in view as the arrows move it.
  createEffect(() => {
    const index = active();
    if (isOpen()) panel()?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  });

  const host = () => floatingHost(trigger(), isOpen());

  const onKeyDown = (e: KeyboardEvent) => {
    const last = rows().length - 1;
    if (!isOpen()) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }
    const move = (at: number) => {
      e.preventDefault();
      setActive(Math.min(Math.max(0, at), last));
    };
    if (e.key === "ArrowDown") move(active() + 1);
    else if (e.key === "ArrowUp") move(active() - 1);
    else if (e.key === "Home" && !isSearchable()) move(0);
    else if (e.key === "End" && !isSearchable()) move(last);
    else if (e.key === "Enter") {
      e.preventDefault();
      choose(rows()[active()]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close(true);
    } else if (e.key === "Tab") close(false);
  };

  const isRangeReady = () => from() !== "" && to() !== "" && from() <= to();
  const activeId = () => (isOpen() && rows()[active()] ? `${id}-row-${active()}` : undefined);

  return (
    <>
      <button
        ref={setTrigger}
        type="button"
        class={props.kind === "scope" ? "interspan-scope" : "interspan-button interspan-picker"}
        data-size={props.kind === "scope" ? undefined : "small"}
        data-variant={props.kind === "scope" ? undefined : (props.variant ?? "secondary")}
        data-open={flag(isOpen())}
        role="combobox"
        aria-label={props.label}
        aria-haspopup="listbox"
        aria-expanded={isOpen()}
        aria-controls={isOpen() ? listId : undefined}
        aria-activedescendant={isSearchable() ? undefined : activeId()}
        disabled={props.disabled}
        onClick={() => (isOpen() ? close(false) : open())}
        onKeyDown={onKeyDown}
      >
        <Show when={shownIcon()}>
          <span class="interspan-button-icon" data-side="left" aria-hidden="true">
            {shownIcon()}
          </span>
        </Show>
        <Show
          when={props.kind === "scope" && props.scope}
          fallback={
            <span class="interspan-button-label">
              <Show when={!((props as HideLabel).hideLabel || props.kind === "many" || isUnfiltered())}>
                <span class="interspan-picker-label">{props.label} </span>
              </Show>
              {shown()}
            </span>
          }
        >
          {(scope) => <ScopeNames scope={scope()} />}
        </Show>
        <span class="interspan-picker-arrow" aria-hidden="true" />
      </button>
      <Show when={host().container}>
        {(container) => (
          <Portal mount={container()}>
            <div ref={setPanel} popover="manual" class="interspan interspan-picker-panel" data-mode={host().mode} onKeyDown={(e) => e.key === "Escape" && close(true)}>
              <Show when={isSearchable()}>
                <input
                  ref={search}
                  class="interspan-picker-search"
                  type="search"
                  placeholder="Search"
                  aria-label={`Search ${props.label.toLowerCase()}`}
                  role="combobox"
                  aria-expanded
                  aria-controls={listId}
                  aria-activedescendant={activeId()}
                  value={query()}
                  onInput={(e) => {
                    setQuery(e.currentTarget.value);
                    setActive(0);
                  }}
                  onKeyDown={onKeyDown}
                />
              </Show>
              <div
                class="interspan-picker-list interspan-scroll"
                data-axis="y"
                id={listId}
                role="listbox"
                aria-label={props.label}
                aria-multiselectable={props.kind === "many" || lists().length > 1 || undefined}
                // A press on a row keeps focus where the keys go.
                onMouseDown={(e) => e.preventDefault()}
              >
                <For each={rows()}>
                  {(row, index) => (
                    <>
                      <Show when={row.list && row.isFirst}>
                        <div class="interspan-menu-heading" data-divider={flag(index() > 0)} aria-hidden="true">
                          {row.list}
                        </div>
                      </Show>
                      <div
                        id={`${id}-row-${index()}`}
                        data-index={index()}
                        class="interspan-picker-option"
                        role="option"
                        aria-selected={row.isSelected}
                        aria-description={row.list}
                        data-active={flag(index() === active())}
                        onPointerMove={() => index() !== active() && setActive(index())}
                        onClick={() => choose(row)}
                      >
                        <span class="interspan-picker-option-label">
                          <Show when={hasIcons()}>
                            <span class="interspan-picker-icon" aria-hidden="true">
                              {row.icon}
                            </span>
                          </Show>
                          {row.label}
                        </span>
                        <span class="interspan-picker-tick" aria-hidden="true" />
                      </div>
                    </>
                  )}
                </For>
                <Show when={rows().length === 0}>
                  <p class="interspan-picker-none">No matches</p>
                </Show>
              </div>
              <ScrollThumb axis="y" />
              <Show when={props.kind === "range" && isCustom()}>
                <form
                  class="interspan-picker-custom"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!isRangeReady() || props.kind !== "range") return;
                    props.onChange({ from: from(), to: to() });
                    close(true);
                  }}
                >
                  <Calendar
                    from={from()}
                    to={to()}
                    max={(props as Range).latest}
                    onPick={(picked) => {
                      if (from() === "" || to() !== "") {
                        setFrom(picked);
                        setTo("");
                      } else if (picked < from()) {
                        setTo(from());
                        setFrom(picked);
                      } else setTo(picked);
                    }}
                  />
                  <button class="interspan-button" data-size="small" data-variant="secondary" type="submit" disabled={!isRangeReady()}>
                    <span class="interspan-button-label">Apply</span>
                  </button>
                </form>
              </Show>
            </div>
          </Portal>
        )}
      </Show>
    </>
  );
}
