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
    <svg className="interspan-country-flag" viewBox="0 0 13 9" shapeRendering="crispEdges" role="img" aria-label={props.label}>
      <title>{props.label}</title>
      {flagPaths(props.country).map(({ fill, d }) => <path key={fill} fill={fill} d={d} />)}
    </svg>
  );
}
