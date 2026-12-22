import { createEffect, onCleanup, createUniqueId, For, Show, type JSX } from "solid-js";
import { Badge, type BadgeTone } from "./badge";
import { ScrollArea } from "./scroll-area";
import { Text } from "./text";

/** When an inspector fills the window it owns focus. Leave nested dialogs and body portals usable. */
function watchInspector(panel: HTMLElement) {
  const chat = panel.closest(".interspan-chat-workspace");
  const query = window.matchMedia(chat ? "(max-width: 1099px)" : "(max-width: 639px)");
  const blocked = new Set<HTMLElement>();
  const cycle = (event: KeyboardEvent) => {
    if (event.key !== "Tab" || event.defaultPrevented || !(event.target instanceof Element) || event.target.closest("dialog[open], .interspan-inspector") !== panel) return;
    const targets = Array.from(panel.querySelectorAll<HTMLElement>("a[href], button, input, select, textarea, [tabindex], summary, iframe"))
      .filter((node) => node.tabIndex >= 0 && !node.matches(":disabled") && node.getClientRects().length && !node.closest("[inert]"));
    const first = targets[0], last = targets.at(-1);
    if (first && last && event.target === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  };
  const release = () => {
    panel.removeEventListener("keydown", cycle);
    panel.removeAttribute("role");
    panel.removeAttribute("aria-modal");
    blocked.forEach((node) => { node.inert = false; });
    blocked.clear();
  };
  const update = () => {
    release();
    if (!query.matches || !panel.closest(".interspan-app-frame-side, .interspan-dock-panel")) return;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.addEventListener("keydown", cycle);
    // Over the whole window it holds back the page; inside a frame of its own (a preview, a card) only that frame.
    const box = panel.getBoundingClientRect();
    const isWholeWindow = box.width >= window.innerWidth - 1 && box.bottom >= window.innerHeight - 1;
    const edge = isWholeWindow ? ".interspan-page" : ".interspan-page, .interspan-app-frame, .interspan-dock";
    for (let node = panel; node.parentElement && node !== document.body && !node.matches(edge); node = node.parentElement) {
      for (const sibling of Array.from(node.parentElement.children)) {
        if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert && !sibling.matches("dialog, script, style")) {
          sibling.inert = true;
          blocked.add(sibling);
        }
      }
    }
    // Opened by a press or a key, it takes focus. Already open when the page loads, it does not.
    if (navigator.userActivation?.hasBeenActive !== false && !panel.contains(document.activeElement)) panel.querySelector<HTMLButtonElement>(".interspan-inspector-close")?.focus({ preventScroll: true });
  };
  // Let the workspace remember the opener before it becomes inert.
  let mounted = true;
  queueMicrotask(() => { if (mounted) update(); });
  query.addEventListener("change", update);
  return () => {
    mounted = false;
    query.removeEventListener("change", update);
    release();
  };
}

/** The selected thing's state, once, beside the line under the title. A word or two. */
export type InspectorStatus = { label: string; tone: BadgeTone };

/**
 * One selected thing, in detail, in a panel docked beside the work (`Dock`), or standing open in a column of the page. Three levels and no more: the title, a
 * section's name, the content. The title and its line stay put; the sections scroll under them in their own box.
 * Sections part by a hairline and equal space, so no section sets its own gaps. Escape closes it while focus is inside.
 */
export function Inspector(props: {
  title: string;
  /** One line under the title: when, where, who. Never a sentence. */
  description?: string;
  /** @deprecated Use `description`. */
  meta?: string;
  status?: InspectorStatus;
  /** Docked, it closes: the cross and Escape call this. Left out, it stands open in a column of the page, with no cross. */
  onClose?: () => void;
  /** InspectorSection, one per kind of detail. */
  children: JSX.Element;
}) {
  const id = createUniqueId();
  let panel!: HTMLElement;
  const description = () => props.description ?? props.meta;
  createEffect(() => {
    if (props.onClose) onCleanup(watchInspector(panel));
  });
  return (
    <aside
      ref={panel}
      class="interspan-inspector"
      data-standing={props.onClose ? undefined : ""}
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented || !(e.target instanceof Element)) return;
        // A nested dialog owns Escape until it closes, including previews mounted in a portal.
        if (e.target.closest("dialog[open], .interspan-inspector") === e.currentTarget) props.onClose?.();
      }}
    >
      <header class="interspan-inspector-head">
        <Text as="h2" size="heading" id={id}>
          {props.title}
        </Text>
        <Show when={props.onClose}>
          <button class="interspan-inspector-close" type="button" aria-label="Close" onClick={() => props.onClose?.()} />
        </Show>
        <Show when={props.status || description()}>
          <p class="interspan-inspector-meta">
            <Show when={props.status}>{(status) => <Badge tone={status().tone}>{status().label}</Badge>}</Show>
            <Show when={description()}>
              <span>{description()}</span>
            </Show>
          </p>
        </Show>
      </header>
      <ScrollArea axis="y" label={`${props.title}, details`}>
        <div class="interspan-inspector-body">{props.children}</div>
      </ScrollArea>
    </aside>
  );
}

/** One kind of detail in an Inspector: its name, quiet, then the content in body text. */
export function InspectorSection(props: { name: string; children: JSX.Element }) {
  return (
    <section class="interspan-inspector-section">
      <h3 class="interspan-inspector-section-name">{props.name}</h3>
      {props.children}
    </section>
  );
}

export type Property = {
  name: string;
  /** Words, a number with its unit, a link or a badge. Never a sentence. */
  value: JSX.Element;
  /** What the value was, for a change about to be made: it stands soft before the value, with an arrow. */
  before?: JSX.Element;
  /** What the value means, in color: warning (late, at risk), success, error. secondary for a value that matters less. */
  tone?: "secondary" | "success" | "warning" | "error";
  /** The row that the others add up to or lead to: a total, or the one chosen. Its name and value are set strong. At most one. */
  strong?: boolean;
};

/** Named facts, one per row: names in one column, values in the next, so every value starts at one edge. */
export function Properties(props: { items: Property[] }) {
  return (
    <dl class="interspan-properties">
      <For each={props.items}>
        {(item) => (
          <div data-strong={item.strong ? "" : undefined}>
            <dt>{item.name}</dt>
            <dd data-tone={item.tone}>
              <Show when={item.before !== undefined}>
                <span class="interspan-property-before">{item.before}</span>
                <span class="interspan-property-arrow" role="img" aria-label="to">
                  {" → "}
                </span>
              </Show>
              {item.value}
            </dd>
          </div>
        )}
      </For>
    </dl>
  );
}
