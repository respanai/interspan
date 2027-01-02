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

// The coins of ISO 4217: these have none, these have thousandths, the others hundredths. Browsers don't agree on them, and
// a page made on a server would read otherwise in Safari.
const NO_COINS = new Set("BIF CLP DJF GNF ISK JPY KMF KRW PYG RWF UGX UYI VND VUV XAF XOF XPF".split(" "));
const THOUSANDTHS = new Set("BHD IQD JOD KWD LYD OMR TND".split(" "));

/** A currency's sign, as English writes it before a number, and how many decimals its smallest coin has: € and 2, ¥ and 0. */
function currencyOf(format: ChartFormat): Currency | undefined {
  const code = format === "money" ? "USD" : typeof format === "object" ? format.money.toUpperCase() : undefined;
  if (code === undefined) return undefined;
  let currency = currencies.get(code);
  if (!currency) {
    // A code no currency can have is written before the number as it came, so one bad row never takes the page down.
    if (!/^[A-Z]{3}$/.test(code)) return { sign: code ? `${code} ` : "", cents: 2 };
    const style = new Intl.NumberFormat("en-US", { style: "currency", currency: code });
    // A sign made of letters keeps the space after it: CHF 1.2K.
    const sign = style.formatToParts(1).reduce((s, part) => (part.type === "currency" || part.type === "literal" ? s + part.value : s), "");
    currency = { sign, cents: NO_COINS.has(code) ? 0 : THOUSANDTHS.has(code) ? 3 : 2 };
    currencies.set(code, currency);
  }
  return currency;
}

// ——— Numbers ———

/** The least and the most of any number of values. Math.min takes them as arguments, and a hundred thousand of those is an error. */
export const lowest = (values: readonly number[], from = Infinity) => values.reduce((least, v) => (v < least ? v : least), from);
export const highest = (values: readonly number[], from = -Infinity) => values.reduce((most, v) => (v > most ? v : most), from);

/** As many rows as someone would step through one at a time. */
const WALKED = 1000;

/** The rows a chart's table says: all of them, or evenly every few of a very long chart, and in what words. */
export function walkedRows<R>(label: string, rows: readonly R[]): { caption: string; rows: { row: R; at: number }[] } {
  const every = Math.ceil(rows.length / WALKED);
  const walked = rows.flatMap((row, at) => (every <= 1 || at % every === 0 || at === rows.length - 1 ? [{ row, at }] : []));
  return { caption: every > 1 ? `${label}. One row in ${every} of ${rows.length.toLocaleString("en-US")}` : label, rows: walked };
}

/** The path of a line through its points, parted where one is missing. */
export function pathOf(points: readonly (readonly [number, number] | null)[]) {
  let d = "";
  let open = false;
  for (const p of points) {
    if (p) d += `${open ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`;
    open = p !== null;
  }
  return d;
}

/** The points with none on either side, which a line can't be drawn through: each a stroke with no length, so its round end is a dot. */
export const lonePoints = (points: readonly (readonly [number, number] | null)[]) =>
  points.flatMap((p, i) => (p && !points[i - 1] && !points[i + 1] ? [`M${p[0].toFixed(1)},${p[1].toFixed(1)}h0`] : [])).join("");

/** A round step near span / count: 1, 2, 2.5 or 5 times a power of ten. */
export function niceStep(span: number, count: number) {
  const raw = span / Math.max(1, count);
  const power = 10 ** Math.floor(Math.log10(raw));
  const unit = raw / power;
  return (unit <= 1 ? 1 : unit <= 2 ? 2 : unit <= 2.5 ? 2.5 : unit <= 5 ? 5 : 10) * power;
}

/** Things are counted whole, so their axis is too: no 0.5 requests. Money steps in whole units once there is more than one of them. */
function wholeStep(step: number, values: readonly number[], span: number, format: ChartFormat) {
  if (format === "percent" || format === "duration" || Number.isInteger(step)) return step;
  const isWhole = format === "count" ? values.every((v) => Number.isInteger(v)) : span >= 2 || span === 0;
  return isWhole ? (step < 1 ? 1 : 5) : step;
}

export type Scale = { lo: number; hi: number; ticks: number[]; step: number };

/** The value axis: zero always on it, round ends, a few ticks. */
export function valueScale(values: readonly number[], count: number, format: ChartFormat): Scale {
  let lo = lowest(values, 0);
  let hi = highest(values, 0);
  const span = hi - lo;
  if (span === 0) hi = 1;
  let step = wholeStep(niceStep(hi - lo, count), values, span, format);
  if (format === "duration") step = durationStep(step);
  lo = Math.floor(lo / step) * step;
  hi = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v / step) * step);
  return { lo, hi, ticks, step };
}

/** A second value axis on the ticks of the first, so its labels stand on the lines already drawn. Zero stands on zero. */
export function matchScale(values: readonly number[], first: Scale, format: ChartFormat): Scale {
  const min = lowest(values, 0);
  const max = highest(values, 0);
  const steps = first.ticks.length - 1;
  const under = Math.round(-first.lo / first.step);
  // Values under zero need lines under zero: where the first axis has none, this one starts at its own low.
  const isOwnZero = min < 0 && under === 0;
  const nice = (span: number) =>
    format === "duration" ? durationStep(niceStep(span, 1)) : wholeStep(niceStep(span, 1), values, max - min, format);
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
  { at: 1e12, suffix: "T" },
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
    const [div, suffix] = top >= 2 * HOUR && scale.step % HOUR === 0 ? [HOUR, "h"] : top >= 2 * MINUTE ? [MINUTE, "m"] : top >= 2000 ? [1000, " s"] : [1, " ms"];
    const d = decimalsFor(scale.step / div);
    return (v) => (v === 0 ? "0" : `${(v / div).toFixed(d)}${suffix}`);
  }
  const top = Math.max(Math.abs(scale.lo), Math.abs(scale.hi));
  const found = UNITS.find((u) => top >= u.at);
  // An axis that ends at 1,000, or steps by 250, says its numbers in full: $250, never $0.25K.
  const unit = found?.suffix === "K" && (top === 1000 || decimalsFor(scale.step / 1000) > 1) ? undefined : found;
  const div = unit?.at ?? 1;
  // Money under 1K has cents or none: $0.50, never $0.5.
  const least = decimalsFor(scale.step / div);
  const currency = currencyOf(format);
  const d = currency && !unit && least > 0 ? Math.max(least, currency.cents) : least;
  const sign = currency?.sign ?? "";
  return (v) => {
    if (v === 0) return `${sign}0`;
    const n = `${sign}${(Math.abs(v) / div).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d })}${unit?.suffix ?? ""}`;
    return v < 0 ? `−${n}` : n;
  };
}

const GROUPED = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** An amount to its smallest coin, or with none when it is whole: 1,204.50, 1,204. */
const inCoins = (a: number, cents: number) =>
  a.toLocaleString("en-US", Number.isInteger(a) ? { maximumFractionDigits: 0 } : { minimumFractionDigits: cents, maximumFractionDigits: cents });

/** A value exactly, as a tooltip or a table shows it: 48,213, $1,204.50, 12.4%, 640 ms, 1m 4s. */
export function exact(v: number | null, format: ChartFormat): string {
  if (v === null || Number.isNaN(v)) return "–";
  const sign = v < 0 ? "−" : "";
  const a = Math.abs(v);
  const currency = currencyOf(format);
  if (currency) return `${sign}${currency.sign}${inCoins(a, currency.cents)}`;
  if (format === "percent") return `${sign}${GROUPED.format(Math.round(a * 1000) / 10)}%`;
  if (format === "duration") return `${sign}${duration(a)}`;
  return `${sign}${GROUPED.format(a)}`;
}

const FINE = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 3 });

/** Its decimals, also where they are none, so numbers that stand one under the other agree: $4.00 by $932.71, 4.0K by 4.2K, 12.0% by 12.4%. */
function even(said: string, format: ChartFormat): string {
  if (said.includes(".")) return said;
  if (format === "percent") return said.replace("%", ".0%");
  const cents = /\d$/.test(said) ? (currencyOf(format)?.cents ?? 0) : 0;
  if (cents) return `${said}.${"0".repeat(cents)}`;
  return said.replace(/(^|\D)(\d{1,2})([KMBT])$/, "$1$2.0$3");
}

/** Exact, and what rounds to nearly nothing keeps three digits: $0.0031 and 0.042%, never $0.00 and 0%. */
export function precise(v: number, format: ChartFormat): string {
  const [times, from, unit] = format === "percent" ? [100, 1, "%"] : format === "duration" ? [1, 0.5, " ms"] : [1, 0.1, ""];
  const a = Math.abs(v * times);
  if (a === 0 || Number.isNaN(a) || a >= from) return even(exact(v, format), format);
  return `${v < 0 ? "−" : ""}${currencyOf(format)?.sign ?? ""}${FINE.format(a)}${unit}`;
}

/** Short, and never none for a number that is some: 0.042% is <0.1%, not 0%. */
export function short(v: number, format: ChartFormat): string {
  const said = even(compact(v, format), format);
  if (v === 0 || /[1-9]/.test(said)) return said;
  const least = format === "percent" ? 0.001 : format === "duration" ? 1 : 10 ** -(currencyOf(format)?.cents ?? 1);
  return `${v < 0 ? ">−" : "<"}${compact(least, format)}`;
}

function duration(ms: number) {
  // Each unit takes over where the one under it would round up to it: 60 s is 1m, and 1m 60s is 2m.
  if (ms < 999.5) return `${Math.round(ms)} ms`;
  if (ms < 9950) return `${(ms / 1000).toFixed(1)} s`;
  if (ms < MINUTE - 500) return `${Math.round(ms / 1000)} s`;
  // From an hour, hours and minutes: 312h, 2h 5m. Seconds stop mattering.
  if (ms >= HOUR - 500) {
    ms = Math.max(ms, HOUR);
    const h = Math.floor(ms / HOUR);
    const rest = Math.floor((ms % HOUR) / MINUTE);
    return rest ? `${GROUPED.format(h)}h ${rest}m` : `${GROUPED.format(h)}h`;
  }
  const seconds = Math.round(ms / 1000);
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s ? `${m}m ${s}s` : `${m}m`;
}

/** A headline number, short: 48.2K, $4.2K, 31.7M, 12.4%, 4.6 s. One decimal under 100 of its unit. */
export function compact(v: number, format: ChartFormat): string {
  if (format === "percent") return exact(v, format);
  if (format === "duration") return exact(v, format);
  if (Number.isNaN(v)) return exact(v, format);
  const a = Math.abs(v);
  // What rounds up to a thousand of its unit is one of the next: 999.7B is 1T, never 1000B.
  const unit = UNITS.find((u) => a >= (u.at > 1e3 ? u.at * 0.9995 : u.at));
  const currency = currencyOf(format);
  const sign = (v < 0 ? "−" : "") + (currency?.sign ?? "");
  // Money under a thousand keeps its cents, so a balance reads to the cent: $182.40.
  if (!unit && currency) return `${sign}${inCoins(a, currency.cents)}`;
  if (!unit) return `${sign}${a >= 100 || Number.isInteger(a) ? GROUPED.format(Math.round(a)) : a.toFixed(1)}`;
  const n = a / unit.at;
  return `${sign}${n >= 100 ? Math.round(n) : n.toFixed(1).replace(/\.0$/, "")}${unit.suffix}`;
}


/** Short values that stand one under the other, with one precision: $18.4K, $13.0K, $840. With cents in one, $4.00 has them too. */
export function compactColumn(values: readonly number[], format: ChartFormat): string[] {
  const labels = values.map((v) => compact(v, format));
  if (currencyOf(format) && labels.some((l) => /\.\d+$/.test(l))) return labels.map((l) => even(l, format));
  const hasTenths = labels.some((l) => /\.\d[KMBT]$/.test(l));
  return hasTenths ? labels.map((l) => l.replace(/(^|\D)(\d{1,2})([KMBT])$/, (label, before: string, n: string, unit: string) => (before === "." ? label : `${before}${n}.0${unit}`))) : labels;
}
