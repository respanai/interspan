import { flag, passThrough, type ControlPassThroughProps } from "./flag";
import { ownValue } from "./own-value";

/**
 * A setting that is on or off and applies as it changes: billed yearly, a kind of cookie. The whole line is pressed. A
 * choice sent later with a form is a Checkbox. Give `checked` and `onChange` to own it, or `defaultChecked` to let it keep its own.
 */
export function Switch(props: {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** Left out, the page decides: small in an app or screen Page, large elsewhere. large beside a form's fields; small for a row of small controls, a small button high with label-size words. */
  size?: "small" | "large";
  /** Shown but not pressable: the words go faint and the track is dashed. */
  disabled?: boolean;
  /** The label is read out but not shown, where a column name or the row already says what the switch turns on. */
  hideLabel?: boolean;
} & (
  | {
    /** Whether it is on, when the page owns it. */
    checked: boolean;
    /** Runs with the new value. */
    onChange: (checked: boolean) => void;
    defaultChecked?: never;
  }
  | {
    /** Whether it is on, when the page owns it. */
    checked?: undefined;
    /** Runs with the new value. */
    onChange?: (checked: boolean) => void;
    /** Whether it starts on, when it keeps its own state. */
    defaultChecked?: boolean;
  }
) &
  ControlPassThroughProps) {
  const [isOn, setIsOn] = ownValue<boolean>(
    {
      get value() { return props.checked; },
      get defaultValue() { return props.defaultChecked; },
      onChange: (on) => props.onChange?.(on),
    },
    false,
  );
  return (
    <div class="interspan-choice" data-size={props.size ?? "large"} data-size-default={flag(props.size === undefined)}>
      <label class="interspan-choice-option">
        <input
          {...passThrough(props)}
          type="checkbox"
          role="switch"
          disabled={props.disabled}
          checked={isOn()}
          onChange={(e) => {
            setIsOn(e.currentTarget.checked);
            // The page may not take the change: the switch shows what the page holds.
            e.currentTarget.checked = isOn();
          }}
        />
        <span class={props.hideLabel ? "interspan-visually-hidden" : undefined}>{props.label}</span>
      </label>
    </div>
  );
}
