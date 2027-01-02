import { For } from "solid-js";
import { flagPaths, type FlagCountry } from "./flag-art";

/**
 * A country's flag, for where someone or something is. All are drawn in one set, pixel by pixel, with a hairline around
 * them, so they look the same on every device. A country outside the set is a type error.
 */
export function CountryFlag(props: {
  country: FlagCountry;
  /** The place, read out and under the pointer: a city or the country. */
  label: string;
}) {
  return (
    <svg class="interspan-country-flag" viewBox="0 0 13 9" shape-rendering="crispEdges" role="img" aria-label={props.label}>
      <title>{props.label}</title>
      <For each={flagPaths(props.country)}>{({ fill, d }) => <path fill={fill} d={d} />}</For>
    </svg>
  );
}
