import { Show, type JSX } from "solid-js";
import { Keyed } from "./keyed";
import { Dynamic } from "solid-js/web";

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
  description?: JSX.Element;
  /** One Button after the words. */
  action?: JSX.Element;
  /** Things to try, each a press. */
  suggestions?: EmptySuggestion[];
}) {
  return (
    <section class="interspan-empty" data-place={props.place ?? "card"} aria-label={props.title}>
      <Show when={props.art}>
        <img class="interspan-empty-art" src={props.art} alt="" />
      </Show>
      <div class="interspan-empty-head">
        {/* A row stands in a section, under the section's own name. */}
        <Dynamic component={props.place === "row" ? "h3" : "h2"} class="interspan-empty-title">
          {props.title}
        </Dynamic>
        <Show when={props.description}>
          <p class="interspan-empty-description">{props.description}</p>
        </Show>
      </div>
      <Show when={props.action}>
        <div class="interspan-empty-action">{props.action}</div>
      </Show>
      <Show when={props.suggestions && props.suggestions.length > 0}>
        <div class="interspan-empty-suggestions">
          <Keyed each={props.suggestions} by={(s) => s.label}>
            {(s) => (
              <button type="button" class="interspan-empty-suggestion" onClick={() => s().onSelect()}>
                <span class="interspan-empty-suggestion-label">{s().label}</span>
                <Show when={s().description ?? s().detail}>
                  <span class="interspan-empty-suggestion-detail">{s().description ?? s().detail}</span>
                </Show>
              </button>
            )}
          </Keyed>
        </div>
      </Show>
    </section>
  );
}
