import { createSignal, untrack, type JSX } from "solid-js";
import { Segmented } from "./segmented";
import { say } from "./words";

export type GridViewsProps = {
  /** One name per Cell, in order. Under the desktop width one Cell shows at a time, picked by these names. */
  views: string[];
  /** The Cell shown under the desktop width, by its name. Leave both out and the first shows; give both to hold it yourself, such as to show a detail once a row is chosen. */
  view?: string;
  /** Runs with the name of the Cell that shows. */
  onViewChange?: (view: string) => void;
};

export function GridViews(props: GridViewsProps & { columns: 3 | 4; children: JSX.Element }) {
  const [own, setOwn] = createSignal(untrack(() => props.views[0] ?? ""));
  const view = () => props.view ?? own();
  const shown = () => Math.max(props.views.indexOf(view()), 0) + 1;
  const change = (next: string) => {
    if (props.view === undefined) setOwn(next);
    props.onViewChange?.(next);
  };
  return (
    <div class="interspan-grid-views">
      <div class="interspan-grid-switch">
        <Segmented label={say("Show")} options={props.views.map((name) => ({ value: name, label: name }))} value={props.views[shown() - 1] ?? ""} onChange={change} />
      </div>
      <div class="interspan-grid" data-columns={props.columns} data-shown={shown()}>
        {props.children}
      </div>
    </div>
  );
}
