// Shared by React, Solid and the copyable registry item.
import type { AvatarDecoration } from "./decoration-art";
import type { ProviderName } from "./provider-art";
import { say, type Word } from "./words";
export type WorkTagProps = {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** A category color from the data source. Only three or six hex digits with a leading # are accepted. */
  color?: string;
  /** "violet" is the old name of purple, kept for now. */
  tone?: "neutral" | "blue" | "purple" | "violet" | "green" | "orange" | "red" | "teal" | "pink" | "brown";
  /** Whose it is, by its logo in place of the square: the agent at work on an item. */
  logo?: ProviderName;
};

export type WorkStatusProps = {
  /** What kind of status it is. Any other word draws an open circle, as `unstarted` does. */
  state?: string;
  /** How far a `started` status is, from 0 to 1. Half when left out. */
  progress?: number;
  /** A color from the data source. Only three or six hex digits with a leading # are accepted. */
  color?: string;
};

export type WorkItem = {
  id: string;
  title: string;
  identifier?: string;
  /** None, urgent, high, medium and low, in that order. */
  priority?: number;
  assignee?: { name: string; src?: string; decoration?: AvatarDecoration; /** The name stands beside the picture. */ showName?: boolean } | null;
  project?: string;
  meta?: string;
  tags?: readonly WorkTagProps[];
  disabled?: boolean;
};

export type WorkGroup = {
  id: string;
  label: string;
  state?: string;
  /** How far a `started` group is, from 0 to 1. Half when left out. */
  progress?: number;
  color?: string;
  items: readonly WorkItem[];
};

export type WorkBoardProps = {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  /** A list, or a board of columns. */
  view: "list" | "board";
  /** The groups, in order. */
  groups: readonly WorkGroup[];
  /** What is chosen. */
  selected?: string | null;
  disabled?: boolean;
  /** Runs with what was pressed, so the page can open it. */
  onOpen: (id: string) => void;
  /** Without this action, cards open but cannot be dragged or moved. */
  onMove?: (id: string, groupId: string) => void;
  /** Runs with the group a new item was asked for in. */
  onCreate?: (groupId: string) => void;
};

export const workColor = (value?: string) =>
  value && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value) ? { "--interspan-work-color": value } : undefined;

const disc = "M8 1.25a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5z";
const canceled = disc + "M4.737 4.737a.808.808 0 0 1 1.142 0L8 6.858l2.121-2.121a.808.808 0 0 1 1.142 1.142L9.142 8l2.121 2.121a.808.808 0 0 1-1.142 1.142L8 9.142l-2.121 2.121a.808.808 0 0 1-1.142-1.142L6.858 8 4.737 5.879a.808.808 0 0 1 0-1.142z";
/** The closed marks are a disc with the sign cut out, so the page shows through in any mode. */
export const workMarks: Readonly<Record<string, string>> = {
  triage: disc + "M9.013 8.982v1.526c0 .421.51.647.838.37l2.975-2.507a.485.485 0 0 0 0-.742L9.851 5.121c-.328-.276-.838-.05-.838.371v1.526H6.987V5.492c0-.421-.51-.647-.838-.371L3.174 7.629a.485.485 0 0 0 0 .742l2.975 2.507c.328.277.838.051.838-.37V8.982z",
  completed: disc + "M11.951 5.249a.85.85 0 0 1 0 1.202l-5 5a.85.85 0 0 1-1.202 0l-2-2a.85.85 0 0 1 1.202-1.202L6.35 9.648l4.399-4.399a.85.85 0 0 1 1.202 0z",
  canceled,
  duplicate: canceled,
};

/** The filled part of a started mark, as a slice from the top. A path, not a dash along a circle: a dash's length is only near its angle, so three quarters ended past 270°. */
export const workShare = (progress = 0.5) => {
  const share = Math.min(1, Math.max(0, progress)), angle = share * 2 * Math.PI;
  if (share === 1) return "M8 4a4 4 0 0 1 0 8 4 4 0 0 1 0-8z";
  const at = (value: number) => Number((8 + 4 * value).toFixed(4));
  return `M8 8V4A4 4 0 ${share > 0.5 ? 1 : 0} 1 ${at(Math.sin(angle))} ${at(-Math.cos(angle))}z`;
};

export const priorities: Word[] = ["No priority", "Urgent", "High priority", "Medium priority", "Low priority"];

export function workLabel(item: WorkItem) {
  return [item.identifier, item.title, item.priority === undefined ? undefined : say(priorities[item.priority] ?? "No priority"),
    item.assignee === null ? say("Unassigned") : item.assignee?.name, item.project, item.meta,
    ...item.tags?.map(tag => tag.label) ?? []].filter(Boolean).join(", ");
}

const enabled = ".interspan-work-open:enabled";
const lane = ".interspan-work-group";
const items = (root: Element) => Array.from(root.querySelectorAll<HTMLButtonElement>(enabled));

// Buttons keep their native Enter, Space and Tab behavior. Arrow keys travel between
// cards, never the move or create buttons. Skip empty columns and disabled cards.
export function workKey(button: HTMLButtonElement, event: Pick<KeyboardEvent, "key" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey" | "preventDefault" | "stopPropagation">) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const board = button.closest<HTMLElement>(".interspan-work");
  const group = button.closest(lane);
  if (!board || !group) return;
  const columns = board.dataset.view === "board";
  const vertical = items(columns ? group : board);
  const index = vertical.indexOf(button);
  let target: HTMLButtonElement | undefined;
  switch (event.key) {
    case "ArrowDown": case "j": target = vertical[index + 1]; break;
    case "ArrowUp": case "k": target = vertical[index - 1]; break;
    case "Home": target = vertical[0]; break;
    case "End": target = vertical.at(-1); break;
    case "ArrowLeft": case "ArrowRight": {
      if (!columns) return;
      const groups = Array.from(board.querySelectorAll(lane)).filter(el => el.querySelector(enabled));
      const other = groups[groups.indexOf(group) + (event.key === "ArrowLeft" ? -1 : 1)];
      if (other) {
        const cards = items(other);
        target = cards[Math.min(index, cards.length - 1)];
      }
      break;
    }
    default: return;
  }
  event.preventDefault();
  event.stopPropagation();
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "nearest", inline: "nearest" });
}

// Only accept drags that started on this board. Never read foreign drop data or
// send private identifiers and titles to another window.
const dragType = "application/x-interspan-work";
export function startWorkDrag(button: HTMLElement, transfer: DataTransfer | null) {
  if (!transfer || !button.draggable) return;
  transfer.effectAllowed = "move";
  transfer.setData(dragType, "move");
  button.setAttribute("data-dragging", "");
}

export function endWorkDrag(element: HTMLElement) {
  const board = element.closest(".interspan-work");
  board?.querySelector("[data-dragging]")?.removeAttribute("data-dragging");
  board?.querySelector("[data-target]")?.removeAttribute("data-target");
}

export function workDrop(group: HTMLElement, event: Pick<DragEvent, "dataTransfer" | "type" | "preventDefault">, props: WorkBoardProps) {
  const transfer = event.dataTransfer;
  if (!props.onMove || props.disabled || !transfer?.types.includes(dragType)) return;
  const board = group.closest(".interspan-work");
  const source = board?.querySelector<HTMLButtonElement>(enabled + "[data-dragging]");
  if (!source || !source.draggable || group.contains(source)) return;
  event.preventDefault();
  transfer.dropEffect = "move";
  if (event.type === "drop") {
    endWorkDrag(group);
    props.onMove(source.dataset.item!, group.dataset.group!);
  } else if (!group.hasAttribute("data-target")) {
    board?.querySelector("[data-target]")?.removeAttribute("data-target");
    group.setAttribute("data-target", "");
  }
}
