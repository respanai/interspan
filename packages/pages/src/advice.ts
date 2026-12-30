/** Whoever builds the page is told, once, when parts are used in a way that shows nothing wrong and does nothing. Readers never are. */

const told = new Set<string>();

/** Only on the machine of whoever builds the page. */
export const isBuilding = () => typeof window !== "undefined" && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

export function advise(advice: string) {
  if (told.has(advice)) return;
  told.add(advice);
  console.warn(`Interspan: ${advice}`);
}

type AnyRow = { id?: string; cells?: readonly unknown[]; open?: boolean; onOpenChange?: unknown; rows?: readonly unknown[] };

/** What a Table is given that can't work: a sort nobody hears, boxes for rows with no id, cells with no column, a row held open. */
export function adviseTable(table: { columns: readonly { name: string; sortable?: unknown }[]; rows: readonly unknown[]; onSort?: unknown; selection?: unknown; caption?: string; label?: string }) {
  if (!isBuilding()) return;
  const name = `the Table "${table.caption ?? table.label ?? table.columns[0]?.name ?? ""}"`;
  if (!table.onSort && table.columns.some((c) => c.sortable)) advise(`${name} has a sortable column and no onSort, so its name is not a button.`);
  for (const row of table.rows) {
    if (row === null || typeof row !== "object" || "heading" in row) continue;
    const one: AnyRow = Array.isArray(row) ? { cells: row } : row;
    if (table.selection && one.id === undefined) advise(`${name} has a selection, and rows with no id can't be chosen.`);
    if ((one.cells?.length ?? 0) > table.columns.length) advise(`${name} has a row with more cells than columns. The last of them are not shown.`);
    if (one.open !== undefined && !one.onOpenChange) advise(`${name} has a row with open and no onOpenChange, so its arrow does nothing.`);
  }
}

/** A range that can't be moved along. */
export function adviseRange(range: { label: string; min?: number; max?: number; step?: number }) {
  if (!isBuilding()) return;
  if (range.min !== undefined && range.max !== undefined && range.min > range.max) advise(`"${range.label}" has a min of ${range.min} over its max of ${range.max}, so it can't move.`);
  if (range.step !== undefined && !(range.step > 0)) advise(`"${range.label}" has a step of ${range.step}. It steps by 1.`);
}
