import { For, Show } from "solid-js";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { Menu } from "./menu";
import { ScrollArea } from "./scroll-area";
import { endWorkDrag, priorities, startWorkDrag, workColor, workDrop, workKey, workLabel,
  type WorkBoardProps, type WorkGroup, type WorkItem, type WorkTagProps } from "./work";

/** A workspace label. The color is data, the type and contrast come from the theme. */
export function WorkTag(props: WorkTagProps) {
  return <span class="interspan-work-tag" data-tone={props.tone} style={workColor(props.color)} title={props.label}>
    <span>{props.label}</span>
  </span>;
}

function Status({ group }: { group: WorkGroup }) {
  return <svg class="interspan-work-status" data-state={group.state} style={workColor(group.color)}
    viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" stroke-width="1.5" fill="none">
    <circle cx="8" cy="8" r="6.25" stroke-dasharray={group.state === "backlog" ? "2 2" : undefined} />
    {group.state === "started" && <path d="M8 3.75a4.25 4.25 0 0 1 0 8.5z" fill="currentColor" stroke="none" />}
    {group.state === "completed" && <path d="m5 8 2 2 4-4" />}
    {group.state === "canceled" && <path d="m5.5 5.5 5 5m0-5-5 5" />}
    {group.state === "triage" && <path d="M8 4v5m0 1v1.5" />}
  </svg>;
}

function Priority(props: { value?: number }) {
  return <span class="interspan-work-priority" title={priorities[props.value ?? 0]} data-priority={props.value} aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="currentColor">
      {props.value === 1 ? <path fill-rule="evenodd" d="M1 1h14v14H1zM7 3h2v6H7zm0 8h2v2H7z" /> :
        props.value ? <>
          <path d="M2 9h3v5H2z" />
          <path d="M6.5 6h3v8h-3z" opacity={(props.value ?? 0) <= 3 ? 1 : 0.25} />
          <path d="M11 2h3v12h-3z" opacity={(props.value ?? 0) <= 2 ? 1 : 0.25} />
        </> : <path d="M2 7h3v2H2zm4.5 0h3v2h-3zm4.5 0h3v2h-3z" />}
    </svg>
  </span>;
}

function Card({ item, group, board }: { item: WorkItem; group: WorkGroup; board: WorkBoardProps }) {
  const disabled = () => !!(item.disabled || board.disabled);
  const movable = () => !disabled() && board.view === "board" && !!board.onMove && board.groups.length > 1;
  return <li class="interspan-work-item" data-selected={item.id === board.selected ? "" : undefined}>
    <button class="interspan-work-open" type="button" disabled={disabled()} data-item={item.id}
      aria-current={item.id === board.selected ? "true" : undefined} aria-label={workLabel(item)} title={item.title}
      onClick={() => board.onOpen(item.id)} onKeyDown={e => workKey(e.currentTarget, e)}
      draggable={movable()} onDragStart={e => startWorkDrag(e.currentTarget, e.dataTransfer)} onDragEnd={e => endWorkDrag(e.currentTarget)}>
      <Priority value={item.priority} />
      <span class="interspan-work-id">{item.identifier}</span>
      <Status group={group} />
      <span class="interspan-work-title">{item.title}</span>
      {!!item.tags?.length && <span class="interspan-work-tags">
        {item.tags.slice(0, 2).map(tag => <WorkTag {...tag} />)}
        {item.tags.length > 2 && <span title={item.tags.slice(2).map(tag => tag.label).join(", ")}>+{item.tags.length - 2}</span>}
      </span>}
      <span class="interspan-work-project" title={item.project}>{item.project}</span>
      <span class="interspan-work-meta" title={item.meta}>{item.meta}</span>
      <span class="interspan-work-person" title={item.assignee?.name ?? "Unassigned"}>
        {item.assignee ? <Avatar name={item.assignee.name} src={item.assignee.src} /> :
          <svg viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" stroke-width="1.5" fill="none">
            <circle cx="8" cy="5" r="3" /><path d="M2 15a6 5.5 0 0 1 12 0" />
          </svg>}
      </span>
    </button>
    <Show when={movable()}><Menu label={"Move " + (item.identifier || item.title)} icon={
      <svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3" cy="8" r="1.25" /><circle cx="8" cy="8" r="1.25" /><circle cx="13" cy="8" r="1.25" /></svg>
    } items={board.groups.filter(g => g.id !== group.id).map(g => ({name: g.label, onSelect: () => board.onMove?.(item.id, g.id)}))} /></Show>
  </li>;
}

/** One set of groups in a compact list or horizontally scrolling board. The host owns vertical scrolling. */
export function WorkBoard(props: WorkBoardProps) {
  const groups = () => <For each={props.groups}>{group =>
    <div class="interspan-work-group" data-group={group.id}
      onDragOver={e => workDrop(e.currentTarget, e, props)} onDrop={e => workDrop(e.currentTarget, e, props)}
      onDragLeave={e => { if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) e.currentTarget.removeAttribute("data-target"); }}>
      <div class="interspan-work-heading">
        <Status group={group} />
        <span class="interspan-work-name" title={group.label}>{group.label}</span>
        <span class="interspan-work-count">{group.items.length}</span>
        {props.onCreate && <Button variant="plain" size="small" label={"Create in " + group.label} disabled={props.disabled}
          icon={<svg viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5"><path d="M2 8h12M8 2v12" /></svg>}
          onClick={() => props.onCreate?.(group.id)} />}
      </div>
      <ul aria-label={group.label}>
        <For each={group.items}>{item => <Card item={item} group={group} board={props} />}</For>
      </ul>
    </div>}</For>;
  return <div class="interspan-work" data-view={props.view}>
    {props.view === "board" ? <ScrollArea axis="x" label={props.label}>
      <div class="interspan-work-lanes">{groups()}</div>
    </ScrollArea> : <div role="region" aria-label={props.label}>{groups()}</div>}
  </div>;
}
