"use client";
import { useEffect, useRef, useState } from "react";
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
type Typed = Exclude<FilterField, { kind: "one" | "many" }>;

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
  const row = useRef<HTMLDivElement>(null);
  // The control in focus, while the row or a panel of its has it.
  const focused = useRef<Element | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const fields = props.fields.filter((field): field is FilterField => !!field);
  const values = props.value as Readonly<Record<string, FilterValue | undefined>>;
  const { shown, waiting } = splitFields(fields, values, adding);
  const set = fields.filter((field) => isSet(field, values[field.key]));
  const change = (changes: Record<string, FilterValue | undefined>) => props.onChange(withValues(fields, values, changes) as FilterValues<Fields>);

  // Clearing can take away the control in focus: a field goes back to More filters, Clear all has nothing left. Focus stays in the row.
  useEffect(() => {
    if (!focused.current || focused.current.isConnected || document.activeElement !== document.body) return;
    focused.current = null;
    if (row.current) tabStops(row.current).at(-1)?.focus({ preventScroll: true });
  });

  const clear = (key: string) => {
    setAdding((now) => (now === key ? null : now));
    change({ [key]: undefined });
  };
  return (
    <div ref={row} className="interspan-filters" role="group" aria-label={say("Filters")} onFocus={(e) => (focused.current = e.target)} onBlur={() => (focused.current = null)}>
      {shown.map((field) => {
        const value = values[field.key];
        if (field.kind === "one") {
          const common = { kind: "one", label: field.label, searchFor: field.searchFor, load: field.load, allowTyped: field.allowTyped, action: field.action } as const;
          const picked = typeof value === "string" ? value : (field.defaultValue ?? "");
          return (
            <Picker key={field.key} {...common} all={field.all} options={field.options} chosen={withPicked(field, [picked])} value={picked} onChange={(next: string) => (next === "" ? clear(field.key) : change({ [field.key]: next }))} />
          );
        }
        if (field.kind === "many") {
          const picked = (value ?? []) as readonly string[];
          return (
            <Picker
              key={field.key}
              kind="many"
              label={field.label}
              all={field.all}
              searchFor={field.searchFor}
              load={field.load}
              options={field.options}
              chosen={withPicked(field, picked)}
              value={picked}
              onChange={(next) => change({ [field.key]: next })}
            />
          );
        }
        return (
          <TypedFilter
            key={field.key}
            field={field}
            value={value}
            isAdding={field.key === adding}
            onApply={(next) => (isSet(field, next) ? change({ [field.key]: next }) : clear(field.key))}
            onLeave={() => setAdding((now) => (now === field.key ? null : now))}
          />
        );
      })}
      {waiting.length > 0 ? (
        <Picker
          kind="one"
          label={say("More filters")}
          value=""
          options={waitingOptions(waiting)}
          onChange={(picked) => {
            const { key, value } = readWaiting(picked);
            if (value === undefined) setAdding(key);
            else change({ [key]: waiting.find((field) => field.key === key)?.kind === "many" ? [value] : value });
          }}
        />
      ) : null}
      {set.length > 1 && !props.hideClear ? (
        <Button
          variant="plain"
          onClick={() => {
            setAdding(null);
            change(Object.fromEntries(set.map((field) => [field.key, undefined])));
          }}
        >
          {say("Clear all")}
        </Button>
      ) : null}
    </div>
  );
}

/** A field whose value is typed: its button says the value, its panel changes it. Leaving the panel without Apply changes nothing. */
function TypedFilter(props: { field: Typed; value: FilterValue | undefined; isAdding: boolean; onApply: (value: FilterValue | undefined) => void; onLeave: () => void }) {
  const { field } = props;
  // Chosen from More filters, it arrives with its panel open.
  const [isOpen, setIsOpen] = useState(props.isAdding);
  const apply = (value: FilterValue | undefined) => {
    setIsOpen(false);
    props.onApply(value);
  };
  return (
    <Popover
      label={field.label}
      value={wordsOf(field, props.value)}
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) props.onLeave();
      }}
      onClear={() => apply(undefined)}
    >
      {field.kind === "range" ? <RangeForm field={field} value={props.value as FilterRange | undefined} onApply={apply} /> : <ValueForm field={field} value={props.value as string | FilterComparison | undefined} onApply={apply} />}
    </Popover>
  );
}

const applyButton = (
  <Button variant="primary" type="submit">
    {say("Apply")}
  </Button>
);

function ValueForm({ field, value: now, onApply }: { field: Exclude<Typed, { kind: "range" }>; value: string | FilterComparison | undefined; onApply: (value: FilterValue) => void }) {
  const [operator, setOperator] = useState(typeof now === "object" ? now.operator : field.kind === "compare" ? (field.operators[0]?.value ?? "") : "");
  const [value, setValue] = useState((typeof now === "object" ? now.value : now) ?? "");
  const [error, setError] = useState<string>();
  const change = (next: string) => {
    setValue(next);
    setError(undefined);
  };
  const box = { label: field.label, hideLabel: true, name: field.key, value, onChange: change, error };
  return (
    <Form
      density="compact"
      actions={applyButton}
      onSubmit={(e) => {
        e.preventDefault();
        const words = value.trim();
        const wrong = words === "" ? null : field.kind === "compare" ? field.validate?.({ operator, value: words }) : field.validate?.(words);
        if (wrong) setError(wrong);
        else onApply(field.kind === "compare" ? { operator, value: words } : words);
      }}
    >
      {field.kind === "compare" && field.operators.length > 1 ? <Select label={say("Comparison")} hideLabel name={`${field.key}-operator`} value={operator} onChange={setOperator} options={[...field.operators]} /> : null}
      {field.kind === "compare" && field.options ? (
        <Select {...box} placeholder={say("Choose")} options={[...field.options]} />
      ) : field.kind === "compare" && field.input === "number" ? (
        <Field {...box} type="number" step="any" unit={field.unit} placeholder={field.placeholder} autoFocus />
      ) : (
        <Field {...box} placeholder={field.placeholder} autoComplete="off" autoFocus />
      )}
    </Form>
  );
}

function RangeForm({ field, value, onApply }: { field: Extract<Typed, { kind: "range" }>; value: FilterRange | undefined; onApply: (value: FilterRange) => void }) {
  const [min, setMin] = useState(String(value?.min ?? ""));
  const [max, setMax] = useState(String(value?.max ?? ""));
  return (
    <Form
      density="compact"
      actions={applyButton}
      onSubmit={(e) => {
        e.preventDefault();
        onApply(rangeOf(min, max));
      }}
    >
      {field.presets ? (
        <Row gap={8}>
          {field.presets.map((preset) => (
            <Button key={preset.label} onClick={() => onApply({ min: preset.min, max: preset.max })}>
              {preset.label}
            </Button>
          ))}
        </Row>
      ) : null}
      <Row gap={8}>
        <Field label={say("At least")} name={`${field.key}-min`} type="number" step="any" unit={field.unit} value={min} onChange={setMin} autoFocus />
        <Field label={say("At most")} name={`${field.key}-max`} type="number" step="any" unit={field.unit} value={max} onChange={setMax} />
      </Row>
    </Form>
  );
}
