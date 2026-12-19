import { Show } from "solid-js";

export type AvatarKind = "person" | "agent" | "system";

function initialsOf(name: string): string {
  const clean = name.trim().replace(/@.*$/, "");
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  return clean.slice(0, 2).toUpperCase() || "?";
}

/** A square identity mark for a person, an AI agent, or the system. Agents wear inverse ink so human and agent turns read apart at a glance. */
export function Avatar(props: {
  name: string;
  /** Optional profile image. Initials remain visible if the image cannot be loaded. */
  src?: string;
  kind?: AvatarKind;
  size?: "small" | "medium";
  showName?: boolean;
  detail?: string;
}) {
  return (
    <span class="interspan-avatar" data-kind={props.kind ?? "person"} data-size={props.size ?? "small"}>
      <span class="interspan-avatar-mark" aria-hidden="true">
        {initialsOf(props.name)}
        {props.src && <img src={props.src} alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onLoad={e => { e.currentTarget.hidden = false; }} onError={e => { e.currentTarget.hidden = true; }} />}
      </span>
      <Show when={props.showName}>
        <span class="interspan-avatar-text">
          <span class="interspan-avatar-name">{props.name}</span>
          <Show when={props.detail}>
            <span class="interspan-avatar-detail">{props.detail}</span>
          </Show>
        </span>
      </Show>
    </span>
  );
}
