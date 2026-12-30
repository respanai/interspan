const decimalsOf = (n: number) => (Number.isFinite(n) ? (String(n).split(".")[1]?.length ?? 0) : 0);

/** The numbers a Stepper can stand on: `min` or 0, and every `step` from there, up to `max`. */
export function steps(range: { min?: number; max?: number; step?: number }) {
  // A step of nothing or less would go nowhere.
  const step = range.step && range.step > 0 ? range.step : 1;
  const min = range.min ?? -Infinity;
  const max = Math.max(min, range.max ?? Infinity);
  const base = range.min ?? 0;
  /** Kept in range, and to the decimals it is written with: 0.1 and 0.2 make 0.3. */
  const keep = (n: number, from: number) => Math.min(max, Math.max(min, Number(n.toFixed(Math.max(decimalsOf(step), decimalsOf(from))))));
  return {
    min,
    max,
    /** One step up (1) or down (-1) from a value. */
    next: (value: number, way: 1 | -1) => keep(value + way * step, value),
    /** The number typed, on the nearest step. Null for what is no number. */
    typed: (text: string) => {
      const n = Number(text);
      return text.trim() === "" || !Number.isFinite(n) ? null : keep(base + Math.round((n - base) / step) * step, base);
    },
  };
}
