// Measures many boxes for the price of one. A read after a write makes the browser lay the page out again, so parts that
// each read and then write as they mount cost a page with fifty of them fifty layouts. Here every read waiting runs
// first, then every write they return, before the browser paints.

/** Reads the page, and returns what to write. */
export type Measure = () => (() => void) | undefined;

const waiting = new Set<Measure>();

function run() {
  const reads = [...waiting];
  waiting.clear();
  for (const write of reads.map((read) => read())) write?.();
}

/** Runs it with every other measure asked for in this turn. Asked for twice, it runs once. */
export function measureTogether(measure: Measure) {
  if (!waiting.size) queueMicrotask(run);
  waiting.add(measure);
}

/** Takes back what was asked for, as a part leaves the page. */
export const measureNoMore = (measure: Measure) => void waiting.delete(measure);
