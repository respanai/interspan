// Whether a select shows its empty choice, a placeholder or "Any", which reads muted. The stylesheet can't ask: a :has()
// with :checked is worked out again on every tick of every checkbox on the page. A select that keeps its own value, and
// that its form can reset, has it written here.
export const writeEmpty = (select: HTMLSelectElement) => select.toggleAttribute("data-empty", select.value === "" && select.selectedIndex >= 0);

/** Keeps `data-empty` right from now on. Returns what stops it. */
export function watchEmpty(select: HTMLSelectElement): () => void {
  const now = () => writeEmpty(select);
  // A reset puts the first choice back after its event.
  const later = () => setTimeout(now);
  const form = select.form;
  now();
  select.addEventListener("change", now);
  form?.addEventListener("reset", later);
  return () => {
    select.removeEventListener("change", now);
    form?.removeEventListener("reset", later);
  };
}
