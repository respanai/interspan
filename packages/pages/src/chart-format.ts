// The numbers of a chart: round steps, one unit and precision for an axis, exact values for a tooltip, short ones for a headline.
// Plain functions, no React, so a server component can use them too.

/** What the numbers are. count: 48.2K. money: $4.2K. percent: a fraction, 0.12 is 12%. duration: milliseconds, 640ms, 4.6s, 1m 4s, 2h 5m. Money under 1K keeps its cents: $182.40.
 * money is in dollars; name another currency by its code, { money: "EUR" }: €4.2K. */
export type ChartFormat = "count" | "money" | "percent" | "duration" | { money: string };
/** Color carries meaning only. neutral is the default; success, warning and error say good, at risk and failed. */
export type ChartTone = "neutral" | "success" | "warning" | "error";
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

// ——— Money ———

type Currency = { sign: string; cents: number };
const currencies = new Map<string, Currency>([["USD", { sign: "$", cents: 2 }]]);

/** A currency's sign, as English writes it before a number, and how many decimals its smallest coin has: € and 2, ¥ and 0. */
function currencyOf(format: ChartFormat): Currency | undefined {
  const code = format === "money" ? "USD" : typeof format === "object" ? format.money.toUpperCase() : undefined;
  if (code === undefined) return undefined;
  let currency = currencies.get(code);
  if (!currency) {
    const style = new Intl.NumberFormat("en-US", { style: "currency", currency: code });
    // A sign made of letters keeps the space after it: CHF 1.2K.
    const sign = style.formatToParts(1).reduce((s, part) => (part.type === "currency" || part.type === "literal" ? s + part.value : s), "");
    currency = { sign, cents: style.resolvedOptions().maximumFractionDigits ?? 2 };
    currencies.set(code, currency);
  }
  return currency;
}

// ——— Numbers ———

/** A round step near span / count: 1, 2, 2.5 or 5 times a power of ten. */
export function niceStep(span: number, count: number) {
  const raw = span / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) * power;
}

export type Scale = { lo: number; hi: number; ticks: number[]; step: number };

/** The value axis: zero always on it, round ends, a few ticks. */
export function valueScale(values: readonly number[], count: number, format: ChartFormat): Scale {
  let lo = Math.min(0, ...values);
  let hi = Math.max(0, ...values);
  if (lo === hi) hi = format === "percent" ? 1 : 1;
  let step = niceStep(hi - lo, count);
  if (format === "duration") step = durationStep(step);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v / step) * step);
  return { lo, hi, ticks, step };
}

/** A second value axis on the ticks of the first, so its labels stand on the lines already drawn. Zero stands on zero. */
export function matchScale(values: readonly number[], first: Scale, format: ChartFormat): Scale {
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const steps = first.ticks.length - 1;
  const under = Math.round(-first.lo / first.step);
  // Values under zero need lines under zero: where the first axis has none, this one starts at its own low.
  const isOwnZero = min < 0 && under === 0;
  const nice = (span: number) => (format === "duration" ? durationStep(niceStep(span, 1)) : niceStep(span, 1));
  let step = isOwnZero
    ? nice((max - min) / steps)
    : nice(Math.max(max / Math.max(1, steps - under), under ? -min / under : 0) || 1 / steps);
  let lo = isOwnZero ? Math.floor(min / step) * step : -under * step;
  while (lo + steps * step < max) {
    step = nice(step * 1.01);
    lo = isOwnZero ? Math.floor(min / step) * step : -under * step;
  }
  const ticks = first.ticks.map((_, i) => Math.round(lo / step + i) * step);
  return { lo, hi: lo + steps * step, ticks, step };
}

// Durations step on the clock: 1, 2, 5, 10, 15, 30 seconds or minutes, not 2.5 seconds.
const CLOCK = [1, 2, 5, 10, 20, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10_000, 15_000, 30_000, MINUTE, 2 * MINUTE, 5 * MINUTE, 10 * MINUTE, 15 * MINUTE, 30 * MINUTE, HOUR];
const durationStep = (step: number) => CLOCK.find((c) => c >= step) ?? Math.ceil(step / HOUR) * HOUR;

const UNITS = [
  { at: 1e9, suffix: "B" },
  { at: 1e6, suffix: "M" },
  { at: 1e3, suffix: "K" },
];

/** The fewest decimals that write every step as it is: 0.25 needs two, or its ticks would read 0.3, 0.5, 0.8. */
const decimalsFor = (step: number) => {
  let d = 0;
  while (d < 4 && Math.abs(step * 10 ** d - Math.round(step * 10 ** d)) > 1e-6) d++;
  return d;
};

/** Tick labels: one unit and one precision for the whole axis. 0, 500K, 1M, 1.5M → 0, 0.5M, 1.0M, 1.5M. */
export function tickFormatter(scale: Scale, format: ChartFormat): (v: number) => string {
  if (format === "percent") {
    const d = decimalsFor(scale.step * 100);
    return (v) => `${(v * 100).toFixed(d)}%`;
  }
  if (format === "duration") {
    const top = Math.max(Math.abs(scale.lo), Math.abs(scale.hi));
    const [div, suffix] = top >= 2 * MINUTE ? [MINUTE, "m"] : top >= 2000 ? [1000, "s"] : [1, "ms"];
    const d = decimalsFor(scale.step / div);
    return (v) => (v === 0 ? "0" : `${(v / div).toFixed(d)}${suffix}`);
  }
  const top = Math.max(Math.abs(scale.lo), Math.abs(scale.hi));
  const unit = UNITS.find((u) => top >= u.at);
  const div = unit?.at ?? 1;
  // Money under 1K has cents or none: $0.50, never $0.5.
  const least = decimalsFor(scale.step / div);
  const currency = currencyOf(format);
  const d = currency && !unit && least > 0 ? Math.max(least, currency.cents) : least;
  const sign = currency?.sign ?? "";
  return (v) => {
    if (v === 0) return `${sign}0`;
    const n = `${sign}${(Math.abs(v) / div).toFixed(d)}${unit?.suffix ?? ""}`;
    return v < 0 ? `−${n}` : n;
  };
}

const GROUPED = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** An amount to its smallest coin, or with none when it is whole: 1,204.50, 1,204. */
const inCoins = (a: number, cents: number) =>
  a.toLocaleString("en-US", Number.isInteger(a) ? { maximumFractionDigits: 0 } : { minimumFractionDigits: cents, maximumFractionDigits: cents });

/** A value exactly, as a tooltip or a table shows it: 48,213 · $1,204.50 · 12.4% · 1m 4s. */
export function exact(v: number | null, format: ChartFormat): string {
  if (v === null) return "–";
  const sign = v < 0 ? "−" : "";
  const a = Math.abs(v);
  const currency = currencyOf(format);
  if (currency) return `${sign}${currency.sign}${inCoins(a, currency.cents)}`;
  if (format === "percent") return `${sign}${GROUPED.format(Math.round(a * 1000) / 10)}%`;
  if (format === "duration") return `${sign}${duration(a)}`;
  return `${sign}${GROUPED.format(a)}`;
}

function duration(ms: number) {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  if (ms < MINUTE) return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)}s`;
  // From an hour, hours and minutes: 312h, 2h 5m. Seconds stop mattering.
  if (ms >= HOUR) {
    const h = Math.floor(ms / HOUR);
    const rest = Math.floor((ms % HOUR) / MINUTE);
    return rest ? `${GROUPED.format(h)}h ${rest}m` : `${GROUPED.format(h)}h`;
  }
  const m = Math.floor(ms / MINUTE);
  const s = Math.round((ms % MINUTE) / 1000);
  return s ? `${m}m ${s}s` : `${m}m`;
}

/** A headline number, short: 48.2K, $4.2K, 31.7M, 12.4%, 4.6s. One decimal under 100 of its unit. */
export function compact(v: number, format: ChartFormat): string {
  if (format === "percent") return exact(v, format);
  if (format === "duration") return exact(v, format);
  const a = Math.abs(v);
  const unit = UNITS.find((u) => a >= u.at);
  const currency = currencyOf(format);
  const sign = (v < 0 ? "−" : "") + (currency?.sign ?? "");
  // Money under a thousand keeps its cents, so a balance reads to the cent: $182.40.
  if (!unit && currency) return `${sign}${inCoins(a, currency.cents)}`;
  if (!unit) return `${sign}${a >= 100 || Number.isInteger(a) ? GROUPED.format(Math.round(a)) : a.toFixed(1)}`;
  const n = a / unit.at;
  return `${sign}${n >= 100 ? Math.round(n) : n.toFixed(1).replace(/\.0$/, "")}${unit.suffix}`;
}


/** Short values that stand one under the other, with one precision: $18.4K, $13.0K, $840. */
export function compactColumn(values: readonly number[], format: ChartFormat): string[] {
  const labels = values.map((v) => compact(v, format));
  const hasTenths = labels.some((l) => /\.\d[KMB]$/.test(l));
  return hasTenths ? labels.map((l) => l.replace(/(^|\D)(\d{1,2})([KMB])$/, (label, before: string, n: string, unit: string) => (before === "." ? label : `${before}${n}.0${unit}`))) : labels;
}
