"use client";
export type AvatarKind = "person" | "agent" | "system";

function initialsOf(name: string): string {
  const clean = name.trim().replace(/@.*$/, "");
  const parts = clean.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  return clean.slice(0, 2).toUpperCase() || "?";
}

// The load or error event can precede hydration. Check the mounted image too.
function syncPhoto(image: HTMLImageElement | null) {
  if (image) image.toggleAttribute("data-loaded", image.complete && image.naturalWidth > 0);
}

/** An identity mark for a person, an AI agent, or the system. Agents wear inverse ink so human and agent turns read apart at a glance. */
export function Avatar(props: {
  name: string;
  /** Optional profile image. Initials remain visible if the image cannot be loaded. */
  src?: string;
  kind?: AvatarKind;
  /** "medium" is the old name of large, kept for now. */
  size?: "small" | "large" | "medium";
  /** A circle, for a face among round ones. Square otherwise. */
  round?: boolean;
  showName?: boolean;
  /** More on it, beside the name: a role, a handle. */
  description?: string;
  /** @deprecated Use `description`. */
  detail?: string;
}) {
  const kind = props.kind ?? "person";
  const size = props.size === "medium" ? "large" : (props.size ?? "small");
  const description = props.description ?? props.detail;
  return (
    <span className="interspan-avatar" data-kind={kind} data-size={size} data-round={props.round ? "" : undefined}>
      <span className="interspan-avatar-mark" aria-hidden="true">
        {initialsOf(props.name)}
        {props.src && (
          <img key={props.src} ref={syncPhoto} src={props.src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer"
            onLoad={e => syncPhoto(e.currentTarget)} onError={e => syncPhoto(e.currentTarget)} />
        )}
      </span>
      {props.showName && (
        <span className="interspan-avatar-text">
          <span className="interspan-avatar-name">{props.name}</span>
          {description && <span className="interspan-avatar-detail">{description}</span>}
        </span>
      )}
    </span>
  );
}
