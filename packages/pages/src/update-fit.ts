// Keeps a phone's title whole beside the update button (update-button.tsx), where the header stands in the title's row
// (phone-header.css). The button says its word only while the title has room for all of its own; else it is the picture alone.
// The room it takes goes to the page as --interspan-page-update, so the title and the page's icons end before it.
export function fitUpdate(button: HTMLElement) {
  const page = button.closest<HTMLElement>('.interspan-page[data-phone-header="title"]');
  const main = page?.querySelector<HTMLElement>(":scope > .interspan-page-body");
  if (!page || !main) return () => {};
  let title: HTMLElement | null = null, room: HTMLElement | null = null, was = "";
  const words = document.createRange();
  const fit = () => {
    button.removeAttribute("data-tight");
    // A button in no row of a phone (a menu is open, a window is wide) takes no room.
    page.style.setProperty("--interspan-page-update", `${button.offsetWidth}px`);
    if (!title || !room || !button.offsetWidth) return;
    words.selectNodeContents(title);
    if (words.getBoundingClientRect().width <= room.getBoundingClientRect().width + 1) return;
    button.setAttribute("data-tight", "");
    page.style.setProperty("--interspan-page-update", `${button.offsetWidth}px`);
  };
  // The window, not the title: what this sets changes the title's width.
  const resize = new ResizeObserver(fit);
  resize.observe(page);
  const look = () => {
    const next = main.querySelector<HTMLElement>(".interspan-heading[data-page-title] .interspan-heading-title");
    const beside = next?.closest<HTMLElement>(".interspan-heading")?.querySelectorAll("button, a").length ?? 0;
    const now = `${beside} ${next?.textContent ?? ""}`;
    if (next === title && now === was) return;
    title = next;
    room = next?.closest<HTMLElement>(".interspan-heading-name") ?? next;
    was = now;
    fit();
  };
  const changes = new MutationObserver(look);
  changes.observe(main, { characterData: true, childList: true, subtree: true });
  look();
  fit();
  void document.fonts?.ready.then(() => button.isConnected && fit());
  return () => {
    resize.disconnect();
    changes.disconnect();
    page.style.removeProperty("--interspan-page-update");
  };
}
