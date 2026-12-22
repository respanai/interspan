"use client";
import { useLayoutEffect, useRef, useId, type ReactNode } from "react";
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
  children: ReactNode;
}) {
  const id = useId();
  const panel = useRef<HTMLElement>(null);
  const description = props.description ?? props.meta;
  const closable = Boolean(props.onClose);
  useLayoutEffect(() => {
    if (closable && panel.current) return watchInspector(panel.current);
  }, [closable]);
  return (
    <aside
      ref={panel}
      className="interspan-inspector"
      data-standing={props.onClose ? undefined : ""}
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || e.defaultPrevented || !(e.target instanceof Element)) return;
        // A nested dialog owns Escape until it closes, including previews mounted in a portal.
        if (e.target.closest("dialog[open], .interspan-inspector") === e.currentTarget) props.onClose?.();
      }}
    >
      <header className="interspan-inspector-head">
        <Text as="h2" size="heading" id={id}>
          {props.title}
        </Text>
        {props.onClose ? <button className="interspan-inspector-close" type="button" aria-label="Close" onClick={props.onClose} /> : null}
        {props.status || description ? (
          <p className="interspan-inspector-meta">
            {props.status ? <Badge tone={props.status.tone}>{props.status.label}</Badge> : null}
            {description ? <span>{description}</span> : null}
          </p>
        ) : null}
      </header>
      <ScrollArea axis="y" label={`${props.title}, details`}>
        <div className="interspan-inspector-body">{props.children}</div>
      </ScrollArea>
    </aside>
  );
}

/** One kind of detail in an Inspector: its name, quiet, then the content in body text. */
export function InspectorSection(props: { name: string; children: ReactNode }) {
  return (
    <section className="interspan-inspector-section">
      <h3 className="interspan-inspector-section-name">{props.name}</h3>
      {props.children}
    </section>
  );
}

export type Property = {
  name: string;
  /** Words, a number with its unit, a link or a badge. Never a sentence. */
  value: ReactNode;
  /** What the value was, for a change about to be made: it stands soft before the value, with an arrow. */
  before?: ReactNode;
  /** What the value means, in color: warning (late, at risk), success, error. secondary for a value that matters less. */
  tone?: "secondary" | "success" | "warning" | "error";
  /** The row that the others add up to or lead to: a total, or the one chosen. Its name and value are set strong. At most one. */
  strong?: boolean;
};

/** Named facts, one per row: names in one column, values in the next, so every value starts at one edge. */
export function Properties(props: { items: Property[] }) {
  return (
    <dl className="interspan-properties">
      {props.items.map((item) => (
        <div key={item.name} data-strong={item.strong ? "" : undefined}>
          <dt>{item.name}</dt>
          <dd data-tone={item.tone}>
            {item.before !== undefined ? (
              <>
                <span className="interspan-property-before">{item.before}</span>
                <span className="interspan-property-arrow" role="img" aria-label="to">
                  {" → "}
                </span>
              </>
            ) : null}
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
