// Shared by React, Solid and the copyable registry item.
/** The one set of status icons, each named after what it shows, so it can stand for any state: a chat's, an issue's, a
 * job's. Outlines of 1.5 on 16 by 16, as the other icons. `circle-loading` turns. */
export type StatusIconName =
  | "circle"
  | "circle-dotted"
  | "circle-loading"
  | "circle-half"
  | "circle-three-quarters"
  | "circle-check"
  | "circle-check-filled"
  | "circle-alert"
  | "circle-slash"
  | "circle-x"
  | "circle-arrows";

/** The color a source of data gives a status, such as one a person chose in Linear, in place of the tone's. Hex alone, as
 * it comes from outside. */
export const statusColor = (value?: string) => (isHex(value) ? { "--interspan-status-mark-color": value } : undefined);
/** Three or six hex digits with a leading #. */
export const isHex = (value?: string) => !!value && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);

/** A slice from the top, inside the ring. A path, not a dash along a circle: a dash's length is only near its angle, so
 * three quarters ended past 270°. */
export const statusShare = (progress: number) => {
  const share = Math.min(1, Math.max(0, progress)), angle = share * 2 * Math.PI;
  if (share === 0) return undefined;
  if (share === 1) return "M8 4.5a3.5 3.5 0 0 1 0 7 3.5 3.5 0 0 1 0-7z";
  const at = (value: number) => Number((8 + 3.5 * value).toFixed(4));
  return `M8 8V4.5A3.5 3.5 0 ${share > 0.5 ? 1 : 0} 1 ${at(Math.sin(angle))} ${at(-Math.cos(angle))}z`;
};

export const statusIcons: Record<StatusIconName, { hasRing: boolean; /** The ring is a disc, and its line is cut out of it. */ isFilled?: boolean; fill?: string; line?: string }> = {
  circle: { hasRing: true },
  "circle-dotted": { hasRing: false, line: "M8 1.75h.01M12.42 3.58h.01M14.25 8h.01M12.42 12.42h.01M8 14.25h.01M3.58 12.42h.01M1.75 8h.01M3.58 3.58h.01" },
  "circle-loading": { hasRing: false, line: "M13.41 4.88A6.25 6.25 0 1 1 8 1.75" },
  "circle-half": { hasRing: true, fill: statusShare(0.5) },
  "circle-three-quarters": { hasRing: true, fill: statusShare(0.75) },
  "circle-check": { hasRing: true, line: "m5.25 8.25 2 2 3.5-4" },
  "circle-check-filled": { hasRing: true, isFilled: true, line: "m5.25 8.25 2 2 3.5-4" },
  "circle-alert": { hasRing: true, line: "M8 4.9v3.6M8 11h.01" },
  "circle-slash": { hasRing: true, line: "m3.75 12.25 8.5-8.5" },
  "circle-x": { hasRing: true, line: "m5.75 5.75 4.5 4.5M10.25 5.75l-4.5 4.5" },
  "circle-arrows": { hasRing: true, line: "M5 8h6M6.5 6.25 4.75 8l1.75 1.75M9.5 6.25 11.25 8 9.5 9.75" },
};
