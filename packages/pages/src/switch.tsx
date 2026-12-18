import { flag } from "./flag";
/**
 * A setting that is on or off and applies as it changes: billed yearly, a kind of cookie. The whole line is pressed. A
 * choice sent later with a form is a Checkbox.
 */
export function Switch(props: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Left out, the page decides: small in an app or screen Page, large elsewhere. large beside a form's fields; small for a row of small controls, a small button high with label-size words. */
  size?: "small" | "large";
  /** Shown but not pressable: the words go faint and the track is dashed. */
  disabled?: boolean;
  /** The label is read out but not shown, where a column name or the row already says what the switch turns on. */
  hideLabel?: boolean;
}) {
  return (
    <div className="interspan-choice" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}>
      <label className="interspan-choice-option">
        <input
          type="checkbox"
          role="switch"
          disabled={props.disabled}
          checked={props.checked}
          onChange={(e) => props.onChange(e.currentTarget.checked)}
        />
        <span className={props.hideLabel ? "interspan-visually-hidden" : undefined}>{props.label}</span>
      </label>
    </div>
  );
}
