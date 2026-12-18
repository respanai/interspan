import type { ReactNode } from "react";

export type EmptySuggestion = {
  label: string;
  detail?: string;
  onSelect: () => void;
};

/** An empty canvas with a clear next step and optional starter prompts. */
export function EmptyState(props: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  suggestions?: EmptySuggestion[];
}) {
  return (
    <section className="interspan-empty" aria-label={props.title}>
      <div className="interspan-empty-head">
        <h2 className="interspan-empty-title">{props.title}</h2>
        {props.description && <p className="interspan-empty-description">{props.description}</p>}
      </div>
      {props.action && <div className="interspan-empty-action">{props.action}</div>}
      {props.suggestions && props.suggestions.length > 0 && (
        <div className="interspan-empty-suggestions">
          {props.suggestions.map((s) => (
            <button key={s.label} type="button" className="interspan-empty-suggestion" onClick={s.onSelect}>
              <span className="interspan-empty-suggestion-label">{s.label}</span>
              {s.detail && <span className="interspan-empty-suggestion-detail">{s.detail}</span>}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
