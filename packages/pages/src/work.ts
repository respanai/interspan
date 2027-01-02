// Shared by React, Solid and the copyable registry item.
import type { AvatarDecoration } from "./decoration-art";
import type { ProviderName } from "./provider-art";
import type { StatusIconName } from "./status-icons";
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

/** The icon of each kind of status. `started` is a circle filled as far as it is. */
export const workIcons: Readonly<Record<string, StatusIconName>> = {
  triage: "circle-arrows",
  backlog: "circle-dotted",
  completed: "circle-check",
  canceled: "circle-x",
  duplicate: "circle-x",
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
