import { createEffect, createMemo, createSignal, For, on, Show, type JSX } from "solid-js";
import { Button } from "./button";
import { Field } from "./field";
import { Form } from "./form";
import { Row } from "./layout";
import { Picker, type PickerOption } from "./picker";
import { Popover } from "./popover";
import { Select } from "./select";
import { tabStops } from "./tab-stops";
import { isSet, rangeOf, readWaiting, splitFields, waitingOptions, withPicked, withValues, wordsOf } from "./filter-fields";
import type { FilterComparison, FilterFieldOf, FilterRange, FilterValue, FilterValues } from "./filter-fields";
import { say } from "./words";

export type { FilterComparison, FilterRange, FilterValue, FilterValues };
/**
 * One field of a Filters row. one: an option from a list. many: any number of them. text: words typed. compare: how, and with
 * what ("is over $5"). range: from one number to another, with presets.
 */
export type FilterField = FilterFieldOf<PickerOption>;
type Kind<K extends FilterField["kind"]> = Extract<FilterField, { kind: K }>;
type Typed = Kind<"text" | "compare" | "range">;

/**
 * What narrows a page or a table, in one row. A field that is not set says what it lets through ("All projects"); a set one
 * names itself ("Project Acme") and has a cross. From two set, Clear all clears them together. Past five fields the rest wait
 * in More filters, one list of every value they take, found by typing.
 * `value` holds only what is set, by each field's key, and changes in one call, so it can go to an address as it is.
 * What sorts, measures or draws the page is no filter: put its Picker beside this.
 */
export function Filters<const Fields extends readonly (FilterField | false | null | undefined)[]>(props: {
  /** In the order they stand, most used first. A false one is left out. */
  fields: Fields;
  /** What it holds, when the page owns it. */
  value: FilterValues<Fields>;
  /** Runs with the new value. */
  onChange: (value: FilterValues<Fields>) => void;
  /** Leaves out Clear all, where the page has one that clears its search too. */
  hideClear?: boolean;
}) {
  let row: HTMLDivElement | undefined;
  // The control in focus, while the row or a panel of its has it.
  let focused: Element | null = null;
  const [adding, setAdding] = createSignal<string | null>(null);
  const fields = createMemo(() => props.fields.filter((field): field is FilterField => !!field));
  const values = () => props.value as Readonly<Record<string, FilterValue | undefined>>;
  const split = createMemo(() => splitFields(fields(), values(), adding()));
  const set = () => fields().filter((field) => isSet(field, values()[field.key]));
  const change = (changes: Record<string, FilterValue | undefined>) => props.onChange(withValues(fields(), values(), changes) as FilterValues<Fields>);
  const clear = (key: string) => {
    setAdding((now) => (now === key ? null : now));
    change({ [key]: undefined });
  };

  // Clearing can take away the control in focus: a field goes back to More filters, Clear all has nothing left. Focus stays in the row.
  createEffect(
    on([split, set], () =>
      queueMicrotask(() => {
        if (!focused || focused.isConnected || document.activeElement !== document.body) return;
        focused = null;
        if (row) tabStops(row).at(-1)?.focus({ preventScroll: true });
      }),
    ),
  );

  // A field stands by its key, so it keeps its control when the page makes its fields again.
  const Standing = (at: { key: string }) => {
    const field = createMemo<FilterField | undefined>((now) => fields().find((f) => f.key === at.key) ?? now);
    const value = () => values()[at.key];
    const of = <K extends FilterField["kind"]>(...kinds: K[]) => {
      const now = field();
      return now && (kinds as string[]).includes(now.kind) ? (now as Kind<K>) : undefined;
    };
    const picked = () => {
      const now = value();
      return typeof now === "string" ? now : (of("one")?.defaultValue ?? "");
    };
    const many = () => (value() ?? []) as readonly string[];
    return (
      <>
        <Show when={of("one")}>
          {(one) => (
            <Picker
              kind="one"
              label={one().label}
              all={one().all}
              searchFor={one().searchFor}
              load={one().load}
              allowTyped={one().allowTyped}
              action={one().action}
              options={one().options}
              chosen={withPicked(one(), [picked()])}
              value={picked()}
              onChange={(next: string) => (next === "" ? clear(at.key) : change({ [at.key]: next }))}
            />
          )}
        </Show>
        <Show when={of("many")}>
          {(field) => (
            <Picker
              kind="many"
              label={field().label}
              all={field().all}
              searchFor={field().searchFor}
              load={field().load}
              options={field().options}
              chosen={withPicked(field(), many())}
              value={many()}
              onChange={(next) => change({ [at.key]: next })}
            />
          )}
        </Show>
        <Show when={of("text", "compare", "range")}>
          {(typed) => (
            <TypedFilter
              field={typed()}
              value={value()}
              isAdding={at.key === adding()}
              onApply={(next) => (isSet(typed(), next) ? change({ [at.key]: next }) : clear(at.key))}
              onLeave={() => setAdding((now) => (now === at.key ? null : now))}
            />
          )}
        </Show>
      </>
    );
  };

  return (
    <div
      ref={row}
      class="interspan-filters"
      role="group"
      aria-label={say("Filters")}
      onFocusIn={(e) => (focused = e.target)}
      // Focus also leaves a control that is taken away. Only one still there was left on purpose.
      onFocusOut={(e) => {
        const left = e.target;
        queueMicrotask(() => {
          if (left.isConnected && focused === left) focused = null;
        });
      }}
    >
      <For each={split().shown.map((field) => field.key)}>{(key) => <Standing key={key} />}</For>
      <Show when={split().waiting.length > 0}>
        <Picker
          kind="one"
          label={say("More filters")}
          value=""
          options={waitingOptions(split().waiting)}
          onChange={(picked: string) => {
            const { key, value } = readWaiting(picked);
            // Once the list has closed and given focus back, or that would read as leaving the new panel.
            if (value === undefined) queueMicrotask(() => setAdding(key));
            else change({ [key]: split().waiting.find((field) => field.key === key)?.kind === "many" ? [value] : value });
          }}
        />
      </Show>
      <Show when={set().length > 1 && !props.hideClear}>
        <Button
          variant="plain"
          onClick={() => {
            const keys = set().map((field) => field.key);
            setAdding(null);
            change(Object.fromEntries(keys.map((key) => [key, undefined])));
          }}
        >
          {say("Clear all")}
        </Button>
      </Show>
    </div>
  );
}

/** A field whose value is typed: its button says the value, its panel changes it. Leaving the panel without Apply changes nothing. */
function TypedFilter(props: { field: Typed; value: FilterValue | undefined; isAdding: boolean; onApply: (value: FilterValue | undefined) => void; onLeave: () => void }) {
  // Chosen from More filters, it arrives with its panel open.
  const [isOpen, setIsOpen] = createSignal(props.isAdding);
  const apply = (value: FilterValue | undefined) => {
    setIsOpen(false);
    props.onApply(value);
  };
  const form = (): JSX.Element => {
    const field = props.field;
    return field.kind === "range" ? (
      <RangeForm field={field} value={props.value as FilterRange | undefined} onApply={apply} />
    ) : (
      <ValueForm field={field} value={props.value as string | FilterComparison | undefined} onApply={apply} />
    );
  };
  return (
    <Popover
      label={props.field.label}
      value={wordsOf(props.field, props.value)}
      open={isOpen()}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) props.onLeave();
      }}
      onClear={() => apply(undefined)}
    >
      {() => form()}
    </Popover>
  );
}

const ApplyButton = () => (
  <Button variant="primary" type="submit">
    {say("Apply")}
  </Button>
);

// Both forms are made as their panel opens, from what is set then.
function ValueForm(props: { field: Kind<"text" | "compare">; value: string | FilterComparison | undefined; onApply: (value: FilterValue) => void }) {
  const { field, value: now } = props;
  const [operator, setOperator] = createSignal(typeof now === "object" ? now.operator : field.kind === "compare" ? (field.operators[0]?.value ?? "") : "");
  const [value, setValue] = createSignal((typeof now === "object" ? now.value : now) ?? "");
  const [error, setError] = createSignal<string>();
  const change = (next: string) => {
    setValue(next);
    setError(undefined);
  };
  const compare = field.kind === "compare" ? field : undefined;
  const Box = (): JSX.Element => {
    if (compare?.options) return <Select label={field.label} hideLabel name={field.key} value={value()} onChange={change} error={error()} placeholder={say("Choose")} options={[...compare.options]} />;
    if (compare?.input === "number")
      return <Field label={field.label} hideLabel name={field.key} value={value()} onChange={change} error={error()} type="number" step="any" unit={compare.unit} placeholder={compare.placeholder} autoFocus />;
    return <Field label={field.label} hideLabel name={field.key} value={value()} onChange={change} error={error()} placeholder={field.kind === "text" ? field.placeholder : compare?.placeholder} autoComplete="off" autoFocus />;
  };
  return (
    <Form
      density="compact"
      actions={<ApplyButton />}
      onSubmit={(e) => {
        e.preventDefault();
        const words = value().trim();
        const wrong = words === "" ? null : field.kind === "compare" ? field.validate?.({ operator: operator(), value: words }) : field.validate?.(words);
        if (wrong) setError(wrong);
        else props.onApply(field.kind === "compare" ? { operator: operator(), value: words } : words);
      }}
    >
      <Show when={compare && compare.operators.length > 1 && compare}>
        {(compare) => <Select label={say("Comparison")} hideLabel name={`${field.key}-operator`} value={operator()} onChange={setOperator} options={[...compare().operators]} />}
      </Show>
      <Box />
    </Form>
  );
}

function RangeForm(props: { field: Kind<"range">; value: FilterRange | undefined; onApply: (value: FilterRange) => void }) {
  const { field, value } = props;
  const [min, setMin] = createSignal(String(value?.min ?? ""));
  const [max, setMax] = createSignal(String(value?.max ?? ""));
  return (
    <Form
      density="compact"
      actions={<ApplyButton />}
      onSubmit={(e) => {
        e.preventDefault();
        props.onApply(rangeOf(min(), max()));
      }}
    >
      <Show when={field.presets}>
        {(presets) => (
          <Row gap={8}>
            <For each={presets()}>{(preset) => <Button onClick={() => props.onApply({ min: preset.min, max: preset.max })}>{preset.label}</Button>}</For>
          </Row>
        )}
      </Show>
      <Row gap={8}>
        <Field label={say("At least")} name={`${field.key}-min`} type="number" step="any" unit={field.unit} value={min()} onChange={setMin} autoFocus />
        <Field label={say("At most")} name={`${field.key}-max`} type="number" step="any" unit={field.unit} value={max()} onChange={setMax} />
      </Row>
    </Form>
  );
}
