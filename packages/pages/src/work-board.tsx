"use client";
import type { CSSProperties } from "react";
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
  return <span className="interspan-work-tag" data-tone={props.tone} style={workColor(props.color) as CSSProperties} title={props.label}>
    {props.logo && <ProviderLogo name={props.logo} size="icon" colored={isAgent(props.logo)} decorative />}
    <span>{props.label}</span>
  </span>;
}

/** A status as issue trackers draw it: dashed, open, filled as far as it is, or closed. Decorative, so name the status beside it. */
export function WorkStatus(props: WorkStatusProps) {
  const mark = workMarks[props.state ?? ""];
  return <svg className="interspan-work-status" data-state={props.state} style={workColor(props.color) as CSSProperties}
    viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" strokeWidth="1.5" fill="none">
    {mark
      ? <path d={mark} fill="currentColor" fillRule="evenodd" stroke="none" />
      : <circle cx="8" cy="8" r="6" strokeDasharray={props.state === "backlog" ? "1.4 1.74" : undefined} strokeDashoffset={props.state === "backlog" ? 0.65 : undefined} />}
    {props.state === "started" && <circle cx="8" cy="8" r="2" strokeWidth="4" strokeDasharray={workShare(props.progress)} transform="rotate(-90 8 8)" />}
  </svg>;
}

function Priority({ value }: { value?: number }) {
  return <span className="interspan-work-priority" title={say(priorities[value ?? 0] ?? "No priority")} data-priority={value} aria-hidden="true">
    <svg viewBox="0 0 16 16" fill="currentColor">
      {value === 1 ? <path fillRule="evenodd" d="M1 1h14v14H1zM7 3h2v6H7zm0 8h2v2H7z" /> :
        value ? <>
          <path d="M2 9h3v5H2z" />
          <path d="M6.5 6h3v8h-3z" opacity={value <= 3 ? 1 : 0.25} />
          <path d="M11 2h3v12h-3z" opacity={value <= 2 ? 1 : 0.25} />
        </> : <path d="M2 7h3v2H2zm4.5 0h3v2h-3zm4.5 0h3v2h-3z" />}
    </svg>
  </span>;
}

function Card({ item, group, board }: { item: WorkItem; group: WorkGroup; board: WorkBoardProps }) {
  const disabled = !!(item.disabled || board.disabled);
  const movable = !disabled && board.view === "board" && !!board.onMove && board.groups.length > 1;
  return <li className="interspan-work-item" data-selected={item.id === board.selected ? "" : undefined}>
    <button className="interspan-work-open" type="button" disabled={disabled} data-item={item.id}
      aria-current={item.id === board.selected ? "true" : undefined} aria-label={workLabel(item)} title={item.title}
      onClick={() => board.onOpen(item.id)} onKeyDown={e => workKey(e.currentTarget, e)}
      draggable={movable} onDragStart={e => startWorkDrag(e.currentTarget, e.dataTransfer)} onDragEnd={e => endWorkDrag(e.currentTarget)}>
      <Priority value={item.priority} />
      <span className="interspan-work-id">{item.identifier}</span>
      <WorkStatus state={group.state} progress={group.progress} color={group.color} />
      <span className="interspan-work-title">{item.title}</span>
      {!!item.tags?.length && <span className="interspan-work-tags">
        {item.tags.slice(0, 2).map((tag, i) => <WorkTag key={i} {...tag} />)}
        {item.tags.length > 2 && <span title={item.tags.slice(2).map(tag => tag.label).join(", ")}>+{item.tags.length - 2}</span>}
      </span>}
      <span className="interspan-work-project" title={item.project}>{item.project}</span>
      <span className="interspan-work-meta" title={item.meta}>{item.meta}</span>
      <span className="interspan-work-person" data-named={flag(item.assignee?.showName)} title={item.assignee?.name ?? say("Unassigned")}>
        {item.assignee ? <Avatar name={item.assignee.name} src={item.assignee.src} decoration={item.assignee.decoration} showName={item.assignee.showName} /> :
          <svg viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" strokeWidth="1.5" fill="none">
            <circle cx="8" cy="5" r="3" /><path d="M2 15a6 5.5 0 0 1 12 0" />
          </svg>}
      </span>
    </button>
    {movable && <Menu label={say("Move {name}", { name: item.identifier || item.title })} icon={
      <svg viewBox="0 0 16 16" fill="currentColor"><circle cx="3" cy="8" r="1.25" /><circle cx="8" cy="8" r="1.25" /><circle cx="13" cy="8" r="1.25" /></svg>
    } items={board.groups.filter(g => g.id !== group.id).map(g => ({name: g.label, onSelect: () => board.onMove?.(item.id, g.id)}))} />}
  </li>;
}

/** One set of groups in a compact list or horizontally scrolling board. The host owns vertical scrolling. */
export function WorkBoard(props: WorkBoardProps) {
  const groups = props.groups.map(group =>
    <div className="interspan-work-group" key={group.id} data-group={group.id}
      onDragOver={e => workDrop(e.currentTarget, e, props)} onDrop={e => workDrop(e.currentTarget, e, props)}
      onDragLeave={e => { if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) e.currentTarget.removeAttribute("data-target"); }}>
      <div className="interspan-work-heading">
        <WorkStatus state={group.state} progress={group.progress} color={group.color} />
        <span className="interspan-work-name" title={group.label}>{group.label}</span>
        <span className="interspan-work-count">{group.items.length}</span>
        {props.onCreate && <Button variant="plain" size="small" label={say("Create in {name}", { name: group.label })} disabled={props.disabled}
          icon={<svg viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.5"><path d="M2 8h12M8 2v12" /></svg>}
          onClick={() => props.onCreate?.(group.id)} />}
      </div>
      <ul aria-label={group.label}>
        {group.items.map(item => <Card key={item.id} item={item} group={group} board={props} />)}
      </ul>
    </div>);
  return <div className="interspan-work" data-view={props.view}>
    {props.view === "board" ? <ScrollArea axis="x" label={props.label}>
      <div className="interspan-work-lanes">{groups}</div>
    </ScrollArea> : <div role="region" aria-label={props.label}>{groups}</div>}
  </div>;
}
