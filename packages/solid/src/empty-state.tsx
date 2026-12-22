import { For, Show, type JSX } from "solid-js";

export type EmptySuggestion = {
  label: string;
  /** A second line under the label. */
  description?: string;
  /** @deprecated Use `description`. */
  detail?: string;
  onSelect: () => void;
};

/** An empty canvas with a clear next step and optional starter prompts. */
export function EmptyState(props: {
  title: string;
  description?: JSX.Element;
  action?: JSX.Element;
  suggestions?: EmptySuggestion[];
}) {
  return (
    <section class="interspan-empty" aria-label={props.title}>
      <div class="interspan-empty-head">
        <h2 class="interspan-empty-title">{props.title}</h2>
        <Show when={props.description}>
          <p class="interspan-empty-description">{props.description}</p>
        </Show>
      </div>
      <Show when={props.action}>
        <div class="interspan-empty-action">{props.action}</div>
      </Show>
      <Show when={props.suggestions && props.suggestions.length > 0}>
        <div class="interspan-empty-suggestions">
          <For each={props.suggestions}>
            {(s) => (
              <button type="button" class="interspan-empty-suggestion" onClick={() => s.onSelect()}>
                <span class="interspan-empty-suggestion-label">{s.label}</span>
                <Show when={s.description ?? s.detail}>
                  <span class="interspan-empty-suggestion-detail">{s.description ?? s.detail}</span>
                </Show>
              </button>
            )}
          </For>
        </div>
      </Show>
    </section>
  );
}
