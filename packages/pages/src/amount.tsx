import { precise, short, type ChartFormat } from "./chart-format";
import { Tooltip } from "./tooltip";

/**
 * A number, short: $4.2K. The exact one, $4,204.50, is under the pointer and is what a screen reader says. A number that is
 * already exact, 840, has no tooltip. It takes the type and color of the words around it, and its figures are of one width.
 */
export function Amount(props: {
  /** The number. A percent is a share: 0.12 is 12%. A duration is in milliseconds. */
  value: number | null | undefined;
  /** What the number is, which says how it is written. */
  format?: ChartFormat;
  /** What is counted, after the exact number: "requests". */
  unit?: string;
  /** What stands where there is no number: "Not read". */
  empty?: string;
}) {
  const { value, format = "count" } = props;
  if (value === null || value === undefined || !Number.isFinite(value)) return <span className="interspan-amount" data-empty="">{props.empty ?? "—"}</span>;
  const said = short(value, format);
  const whole = precise(value, format);
  if (said === whole) return <span className="interspan-amount">{said}</span>;
  const read = props.unit ? `${whole} ${props.unit}` : whole;
  return (
    <Tooltip content={read}>
      <span className="interspan-amount">
        <span aria-hidden="true">{said}</span>
        <span className="interspan-visually-hidden">{read}</span>
      </span>
    </Tooltip>
  );
}
