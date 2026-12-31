import { Show } from "solid-js";
import { Keyed } from "./keyed";
import { flag } from "./flag";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { Menu } from "./menu";
import { isAgent } from "./provider-art";
import { ProviderLogo } from "./provider-logo";
import { ScrollArea } from "./scroll-area";
import { endWorkDrag, priorities, startWorkDrag, workColor, workDrop, workKey, workLabel, workMarks, workShare,
  type WorkBoardProps, type WorkGroup, type WorkItem, type WorkStatusProps, type WorkTagProps } from "./work";
import { say } from "./words";

/** A workspace label. The color is data, the type and contrast come from the theme. */
export function WorkTag(props: WorkTagProps) {
  return <span class="interspan-work-tag" data-tone={props.tone} style={workColor(props.color)} title={props.label}>
    <Show when={props.logo}>{logo => <ProviderLogo name={logo()} size="icon" colored={isAgent(logo())} decorative />}</Show>
    <span>{props.label}</span>
  </span>;
}

/** A status as issue trackers draw it: dashed, open, filled as far as it is, or closed. Decorative, so name the status beside it. */
export function WorkStatus(props: WorkStatusProps) {
  const mark = () => workMarks[props.state ?? ""];
  return <svg class="interspan-work-status" data-state={props.state} style={workColor(props.color)}
    viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" stroke-width="1.5" fill="none">
    {mark()
      ? <path d={mark()} fill="currentColor" fill-rule="evenodd" stroke="none" />
      : <circle cx="8" cy="8" r="6" stroke-dasharray={props.state === "backlog" ? "1.4 1.74" : undefined} stroke-dashoffset={props.state === "backlog" ? 0.65 : undefined} />}
    {props.state === "started" && <circle cx="8" cy="8" r="2" stroke-width="4" stroke-dasharray={workShare(props.progress)} transform="rotate(-90 8 8)" />}
  </svg>;
}

function Priority(props: { value?: number }) {
  return <span class="interspan-work-priority" title={say(priorities[props.value ?? 0] ?? "No priority")} data-priority={props.value} aria-hidden="true">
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

function Card(props: { item: WorkItem; group: WorkGroup; board: WorkBoardProps }) {
  const disabled = () => !!(props.item.disabled || props.board.disabled);
  const movable = () => !disabled() && props.board.view === "board" && !!props.board.onMove && props.board.groups.length > 1;
  return <li class="interspan-work-item" data-selected={props.item.id === props.board.selected ? "" : undefined}>
    <button class="interspan-work-open" type="button" disabled={disabled()} data-item={props.item.id}
      aria-current={props.item.id === props.board.selected ? "true" : undefined} aria-label={workLabel(props.item)} title={props.item.title}
      onClick={() => props.board.onOpen(props.item.id)} onKeyDown={e => workKey(e.currentTarget, e)}
      draggable={movable()} onDragStart={e => startWorkDrag(e.currentTarget, e.dataTransfer)} onDragEnd={e => endWorkDrag(e.currentTarget)}>
      <Priority value={props.item.priority} />
      <span class="interspan-work-id">{props.item.identifier}</span>
      <WorkStatus state={props.group.state} progress={props.group.progress} color={props.group.color} />
      <span class="interspan-work-title">{props.item.title}</span>
      {!!props.item.tags?.length && <span class="interspan-work-tags">
        {props.item.tags.slice(0, 2).map(tag => <WorkTag {...tag} />)}
        {props.item.tags.length > 2 && <span title={props.item.tags.slice(2).map(tag => tag.label).join(", ")}>+{props.item.tags.length - 2}</span>}
      </span>}
      <span class="interspan-work-project" title={props.item.project}>{props.item.project}</span>
      <span class="interspan-work-meta" title={props.item.meta}>{props.item.meta}</span>
      <span class="interspan-work-person" data-named={flag(props.item.assignee?.showName)} title={props.item.assignee?.name ?? say("Unassigned")}>
        {props.item.assignee ? <Avatar name={props.item.assignee.name} src={props.item.assignee.src} decoration={props.item.assignee.decoration} showName={props.item.assignee.showName} /> :
          <svg viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" stroke-width="1.5" fill="none">
            <circle cx="8" cy="5" r="3" /><path d="M2 15a6 5.5 0 0 1 12 0" />
          </svg>}
      </span>
    </button>
    <Show when={movable()}><Menu label={say("Move {name}", { name: props.item.identifier || props.item.title })} icon={
      <svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3" cy="8" r="1.25" /><circle cx="8" cy="8" r="1.25" /><circle cx="13" cy="8" r="1.25" /></svg>
    } items={props.board.groups.filter(g => g.id !== props.group.id).map(g => ({name: g.label, onSelect: () => props.board.onMove?.(props.item.id, g.id)}))} /></Show>
  </li>;
}

/** One set of groups in a compact list or horizontally scrolling board. The host owns vertical scrolling. */
export function WorkBoard(props: WorkBoardProps) {
  const groups = () => <Keyed each={props.groups} by={(group) => group.id}>{group =>
    <div class="interspan-work-group" data-group={group().id}
      onDragOver={e => workDrop(e.currentTarget, e, props)} onDrop={e => workDrop(e.currentTarget, e, props)}
      onDragLeave={e => { if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) e.currentTarget.removeAttribute("data-target"); }}>
      <div class="interspan-work-heading">
        <WorkStatus state={group().state} progress={group().progress} color={group().color} />
        <span class="interspan-work-name" title={group().label}>{group().label}</span>
        <span class="interspan-work-count">{group().items.length}</span>
        {props.onCreate && <Button variant="plain" size="small" label={say("Create in {name}", { name: group().label })} disabled={props.disabled}
          icon={<svg viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5"><path d="M2 8h12M8 2v12" /></svg>}
          onClick={() => props.onCreate?.(group().id)} />}
      </div>
      <ul aria-label={group().label}>
        <Keyed each={group().items} by={(item) => item.id}>{item => <Card item={item()} group={group()} board={props} />}</Keyed>
      </ul>
    </div>}</Keyed>;
  return <div class="interspan-work" data-view={props.view}>
    {props.view === "board" ? <ScrollArea axis="x" label={props.label}>
      <div class="interspan-work-lanes">{groups()}</div>
    </ScrollArea> : <div role="region" aria-label={props.label}>{groups()}</div>}
  </div>;
}
