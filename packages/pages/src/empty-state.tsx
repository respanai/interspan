import type { ReactNode } from "react";

export type EmptySuggestion = {
  label: string;
  /** A second line under the label. */
  description?: string;
  /** @deprecated Use `description`. */
  detail?: string;
  onSelect: () => void;
};

/** card (the default): a bordered card at the start of what holds it. page: the page's own words when it has nothing yet, in
 * the middle of the room under the title. row: one quiet line in a section, its action at the end. frame: inside a frame
 * that waits for its content (a video, a preview), in its middle. */
export type EmptyPlace = "card" | "page" | "row" | "frame";

/** An empty place with a clear next step: what goes here, one line, and the way to fill it. */
export function EmptyState(props: {
  /** Where it stands. See the note over its type. */
  place?: EmptyPlace;
  title: string;
  /** A line drawing over the words, by its address: black on nothing, turned to white in dark mode. For page, row and frame. */
  art?: string;
  /** A line about it. */
  description?: ReactNode;
  /** One Button after the words. */
  action?: ReactNode;
  /** Things to try, each a press. */
  suggestions?: EmptySuggestion[];
}) {
  // A row stands in a section, under the section's own name.
  const Title = props.place === "row" ? "h3" : "h2";
  return (
    <section className="interspan-empty" data-place={props.place ?? "card"} aria-label={props.title}>
      {props.art ? <img className="interspan-empty-art" src={props.art} alt="" /> : null}
      <div className="interspan-empty-head">
        <Title className="interspan-empty-title">{props.title}</Title>
        {props.description && <p className="interspan-empty-description">{props.description}</p>}
      </div>
      {props.action && <div className="interspan-empty-action">{props.action}</div>}
      {props.suggestions && props.suggestions.length > 0 && (
        <div className="interspan-empty-suggestions">
          {props.suggestions.map((s) => (
            <button key={s.label} type="button" className="interspan-empty-suggestion" onClick={s.onSelect}>
              <span className="interspan-empty-suggestion-label">{s.label}</span>
              {(s.description ?? s.detail) && <span className="interspan-empty-suggestion-detail">{s.description ?? s.detail}</span>}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
