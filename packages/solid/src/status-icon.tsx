import { Show } from "solid-js";
import { statusIcons, statusShare, type StatusIconName } from "./status-icons";

/** The lines of an icon, for the svg around them: an issue's status colors its own. */
export function StatusDrawing(props: { name: StatusIconName; progress?: number }) {
  const icon = () => statusIcons[props.name];
  const fill = () => icon().fill ?? (props.name === "circle" && props.progress !== undefined ? statusShare(props.progress) : undefined);
  return (
    <>
      <Show when={icon().hasRing}><circle cx="8" cy="8" r="6.25" fill={icon().isFilled ? "currentColor" : undefined} /></Show>
      <Show when={icon().line}>{(line) => <path d={line()} stroke={icon().isFilled ? "var(--interspan-color-bg)" : undefined} />}</Show>
      <Show when={fill()}>{(share) => <path d={share()} fill="currentColor" stroke="none" />}</Show>
    </>
  );
}

/** A status icon on its own, in the color of the text around it: for a menu, a tab, a heading. Decorative, so name the
 * status beside it. With no words near, use a StatusMark. */
export function StatusIcon(props: {
  /** What it shows. */
  name: StatusIconName;
  /** Fills a `circle` from the top, from 0 to 1: how far something is. */
  progress?: number;
}) {
  return (
    <svg class="interspan-status-icon" data-icon={props.name} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <StatusDrawing name={props.name} progress={props.progress} />
    </svg>
  );
}
