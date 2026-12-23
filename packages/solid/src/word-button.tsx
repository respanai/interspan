import type { JSX } from "solid-js";

/** Enter and Space press it, once however long they are held, as they do a button. */
function pressByKey(e: KeyboardEvent & { currentTarget: HTMLElement }) {
  if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
  e.preventDefault();
  if (!e.repeat) e.currentTarget.click();
}

/**
 * Words of a line that are a button. A <button> is one box whatever its display says, so words that wrap in it stand on
 * their last line and run over what is above. These wrap as a link's do, line by line.
 */
export function WordButton(props: { class: string; onClick?: () => void; children: JSX.Element; "aria-current"?: "true"; "data-copy"?: string; "data-copied"?: "" }) {
  return (
    <span class={props.class} role="button" tabIndex={0} aria-current={props["aria-current"]} data-copy={props["data-copy"]} data-copied={props["data-copied"]} onClick={() => props.onClick?.()} onKeyDown={pressByKey}>
      {props.children}
    </span>
  );
}
