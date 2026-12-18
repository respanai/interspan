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
  kind?: AvatarKind;
  size?: "small" | "medium";
  showName?: boolean;
  detail?: string;
}) {
  const kind = props.kind ?? "person";
  const size = props.size ?? "small";
  return (
    <span className="interspan-avatar" data-kind={kind} data-size={size}>
      <span className="interspan-avatar-mark" aria-hidden="true">
        {initialsOf(props.name)}
      </span>
      {props.showName && (
        <span className="interspan-avatar-text">
          <span className="interspan-avatar-name">{props.name}</span>
          {props.detail && <span className="interspan-avatar-detail">{props.detail}</span>}
        </span>
      )}
    </span>
  );
}
