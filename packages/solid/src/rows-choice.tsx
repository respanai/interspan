import { createEffect, For, on, onCleanup, onMount, Show, type JSX } from "solid-js";
import { BeforeTitle, type Issue } from "./issue-key";
import { Keyed } from "./keyed";
import { flag } from "./flag";
import { AfterName, Badge, StatusMark, type BadgeTone, type NameTag, type StatusTone } from "./badge";
import type { StatusIconName } from "./status-icons";
import { Avatar, type Presence } from "./avatar";
import { AvatarFaces, type AvatarStackPerson } from "./avatar-stack";
import type { AvatarDecoration } from "./decoration-art";
import { BrandMark, type BrandName } from "./brand-mark";
import { PartCard } from "./tooltip";
import { leaveFaces, lineUpFaces } from "./rows-line";
import { Button } from "./button";
import { Menu, type MenuItem } from "./menu";
import { Anchor } from "./link";
import { opening } from "./link-opening";
import { say } from "./words";

type RowLine = {
  /** Where it came from, by its mark at the start of the row: a channel, a network. Rows without one keep the room. */
  brand?: BrandName;
  /** A person instead of a brand, with a fallback when no photo is available, and what they earned and wear. */
  avatar?: {
    name: string;
    src?: string;
    decoration?: AvatarDecoration;
    /** Whether they are here now, as on an Avatar. */
    presence?: Presence;
    /** More on them, in a HoverCard over the picture and the title. */
    preview?: JSX.Element;
  };
  /** A mark of the page's own instead of a brand or a person: what kind of thing the row is. Drawn at the icon size. */
  icon?: JSX.Element;
  title: string;
  /** The issue it is about, before the title: how urgent it is and its key. */
  issue?: Issue;
  /** How far it stands under the row before it, from 1 to 3, when it is a part of that one. What leads the row
   * steps in, its mark when it has one, and a thin line leads to it. In a list with statuses the titles keep their one edge. */
  level?: 1 | 2 | 3;
  /** How it stands, as a small tag before the title: Working, Offline. The tags of a list share a column, so its titles
   * start on one edge. With `mark` it is that mark alone, and the label is read out: for a list whose groups or second lines
   * say how each stands. An `across` list, which has columns of its own, shows it by the trail. */
  status?: { tone: StatusTone; label: string; mark?: StatusIconName; /** In place of the tone's, from the data source. */ color?: string };
  /** A second line under the title: a handle, a place, a short status. */
  description?: string;
  /** @deprecated Use `description`. */
  detail?: string;
  /** Who wrote it, where the title is not their name: before the description on the second line. */
  author?: { name: string; tag?: NameTag };
  /** Whose it is, by picture and name before the trail. */
  by?: { name: string; src?: string; tag?: NameTag };
  /** Who is in it, as faces alone, in the place of `by`: whose it is first. `label` stands before their names in the title and
   * read out: "In this chat:". */
  people?: { label: string; list: AvatarStackPerson[] };
  /** What ends the line: a count or a word, quiet and in tabular figures. */
  trail?: string | number;
  /** How much of a limit is used, from 0 to 1, as a percent and a small bar at the end of the line: `label` names the limit.
   * `isOver` turns it orange before 80 percent: it will be used up before it starts over. */
  meter?: { label: string; value: number; isOver?: boolean };
  /** What it is or what does it, as a small mark before the title, read after it: the agent of a chat, the network of a post.
   * For a list that leads with `status`. The label is read out, and shows when the pointer rests on it. */
  kind?: { icon: JSX.Element; label: string };
  /** A tag right after the title, for what to know of it before opening it: Out of office, Private. An `across` list, which has
   * columns of its own, shows it by the trail. */
  tag?: NameTag;
  /** A tag beside the trail. For how a thing stands use `status`. Unread sits by the title instead, after the tag. */
  badge?: { tone: BadgeTone; label: string; /** How it stands, drawn before the words. */ mark?: StatusIconName; /** In place of the tone's, from the data source. */ color?: string };
};

export type RowChoice = RowLine & { value: string };

/** One thing that belongs to an open row, on the line under it: where it leads, or with `onSelect` something done here, such as
 * showing the rest. `isClosed` strikes it through: it ended without being done. `tone` colors its mark and its words by how it
 * stands, where neutral steps back. `name` is read out instead of the label and shows on hover, when only the mark says how it stands. */
export type RowLink = { label: string; icon?: JSX.Element; isClosed?: boolean; tone?: StatusTone; name?: string } & ({ href: string; onSelect?: never } | { href?: never; onSelect: () => void });

/** A row that opens something in place when pressed: a dialog, a panel. `id` keeps it apart from the others.
 * `topic` leads the description in ink: a message's subject before its first words.
 * `expanded` says whether the row's own list is open under it, for a row that opens in place; open, its title is strong.
 * `note` is a word in a column of its own before the trail, when `across`: which account, which list.
 * `actions` act on the row without opening it, as Archive on a message: with a pointer they show over the row's end while
 * it is pointed at or holds focus, in the end's own room, so nothing moves; on touch a swipe toward the start shows them,
 * and a swipe across most of the row does the first. The first is the one done most.
 * `menu` holds everything that can be done to the row, behind a mark after them. `links` are what belongs to it, such as the
 * pull requests of a task, on a line of their own under its words. */
export type RowOpen = RowLine & { id: string; topic?: string; note?: string; expanded?: boolean; onOpen: () => void; actions?: { label: string; icon: JSX.Element; onSelect: () => void }[]; menu?: MenuItem[]; links?: RowLink[] };

export type ChoiceRowsProps = {
  /** Read out for the list. */
  label: string;
  /** Keep the status beside the title when only the second line is too long. */
  compact?: boolean;
  /** What it holds, in order. */
  items: RowChoice[];
  /** The chosen row's value. */
  value: string;
} & (
  | {
    /** Runs with the new value. */
    onChange: (value: string) => void;
    onValueChange?: never;
  }
  | {
    onChange?: never;
    /** @deprecated Use `onChange`. */
    onValueChange: (value: string) => void;
  }
);

export type OpenRowsProps = {
  /** Read out for the list. */
  label: string;
  /** Keep the status beside the title when only the second line is too long. */
  compact?: boolean;
  /** Many rows to scan, as an inbox: each on one line in columns, the title, then its topic and description, then its
   * note and trail, so names line up under names and times under times. An unread mark stands before the title. A list
   * under 560 wide folds each row in two: the title and its trail, then the rest. */
  across?: boolean;
  /** Id of the item currently shown in the adjacent panel or dialog. */
  current?: string;
  /** What it holds, in order. */
  items: RowOpen[];
};

/** Where a person's card opens in a row. */
const PERSON = ".interspan-rows-brand, .interspan-rows-mark > .interspan-avatar, .interspan-rows-title";

/** As much of a cut title as still tells one row from the next. */
const READABLE = 320;

/** One list reads as one rhythm: when any row can't hold its words and its end on one line, every row puts its end
 * under its words. Measured from the words' full widths, so the answer never depends on the layout it sets. */
function stacked(list: () => HTMLUListElement) {
  onMount(() => {
    const ul = list();
    // Flexed text can occupy the whole row once stacked. Measure the text itself so widening
    // the list or changing the detail allows the end to return to the title line.
    const range = document.createRange();
    const width = (el: Element) => {
      range.selectNodeContents(el);
      return range.getBoundingClientRect().width;
    };
    const measure = () => {
      lineUpFaces(ul, measure);
      const wordsSelector = ul.hasAttribute("data-compact") ? ".interspan-rows-title" : ".interspan-rows-title, .interspan-rows-detail";
      const needs = Array.from(ul.querySelectorAll<HTMLElement>(".interspan-rows-body")).some((body) => {
        const end = body.querySelector<HTMLElement>(".interspan-rows-end");
        if (!end) return false;
        const beside = Array.from(body.querySelectorAll<HTMLElement>('.interspan-rows-kind, .interspan-rows-head > .interspan-badge:not([data-tone="unread"])'))
          .reduce((sum, el) => sum + el.offsetWidth + (parseFloat(getComputedStyle(el.parentElement!).columnGap) || 0), 0);
        const words = Math.max(...Array.from(body.querySelectorAll(wordsSelector), (el) => width(el) + (el.matches(".interspan-rows-title") ? beside : 0)));
        const gap = parseFloat(getComputedStyle(body).columnGap) || 0;
        const line = body.getBoundingClientRect().width + 0.5;
        const room = line - gap - end.getBoundingClientRect().width;
        // Words longer than the whole line are cut either way, so with room to read they never move every row's end.
        return words > room && !(words > line && room >= READABLE);
      });
      ul.toggleAttribute("data-stacked", needs);
      // A stacked row's mark stays centered on its words, not on the words and the end under them.
      for (const body of Array.from(ul.querySelectorAll<HTMLElement>(".interspan-rows-body"))) {
        const text = body.querySelector<HTMLElement>(".interspan-rows-text");
        if (needs && text) body.parentElement?.style.setProperty("--interspan-rows-words", `${text.offsetHeight}px`);
        else body.parentElement?.style.removeProperty("--interspan-rows-words");
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(ul);
    const observed = new MutationObserver(measure);
    observed.observe(ul, { subtree: true, childList: true, characterData: true, attributeFilter: ["data-compact"] });
    document.fonts?.ready.then(measure);
    onCleanup(() => {
      observer.disconnect();
      observed.disconnect();
      leaveFaces(ul);
    });
  });
}

const MOVE: Record<string, (at: number, count: number) => number> = {
  ArrowDown: (at, count) => Math.min(at + 1, count - 1),
  ArrowUp: (at) => Math.max(at - 1, 0),
  Home: () => 0,
  End: (_, count) => count - 1,
};

export function ChoiceRows(props: ChoiceRowsProps) {
  let list!: HTMLUListElement;
  stacked(() => list);
  const chosen = () => props.items.findIndex((item) => item.value === props.value);
  const hasBrands = () => props.items.some((item) => item.brand || item.avatar || item.icon);
  const hasStatus = () => props.items.some((item) => item.status);
  // The chosen row stays in view, however it was chosen: a press, the keys, or the page.
  createEffect(
    on(
      () => props.value,
      () => list.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }),
    ),
  );
  const choose = (value: string) => (props.onChange ?? props.onValueChange)?.(value);
  const onKeyDown = (e: KeyboardEvent) => {
    const move = MOVE[e.key];
    // A person's card is drawn elsewhere on the page, and its keys and presses are its own.
    if (!list.contains(e.target as Node)) return;
    if (!move || !props.items.length) return;
    e.preventDefault();
    const next = move(chosen() === -1 ? 0 : chosen(), props.items.length);
    const item = props.items[next];
    if (!item) return;
    if (item.value !== props.value) choose(item.value);
    list.querySelectorAll<HTMLElement>('[role="option"]')[next]?.focus();
  };
  return (
    <ul ref={list} class="interspan-rows" data-choose="" data-compact={flag(props.compact)} data-status={hasStatus() ? statusColumn(props.items) : undefined} role="listbox" aria-label={props.label} onKeyDown={onKeyDown}>
      <Keyed each={props.items} by={(item) => item.value}>
        {(item, i) => (
          <li
            role="option"
            aria-selected={i() === chosen()}
            // One stop for the whole list: the chosen row, or the first when none is.
            tabIndex={i() === chosen() || (chosen() === -1 && i() === 0) ? 0 : -1}
            onClick={(e) => e.currentTarget.contains(e.target) && item().value !== props.value && choose(item().value)}
          >
            <Line item={item()} rails={railsOf(props.items, i(), hasBrands() || hasStatus())} hasBrands={hasBrands()} hasStatus={hasStatus()} />
            <Show when={item().avatar?.preview}>{(preview) => <PartCard over={PERSON}>{preview()}</PartCard>}</Show>
          </li>
        )}
      </Keyed>
    </ul>
  );
}

/** A list of marks alone needs no room for words before its titles. */
const statusColumn = (items: RowLine[]) => (items.every((item) => !item.status || item.status.mark) ? "marks" : "");

function RowStatus(props: NonNullable<RowLine["status"]>) {
  return (
    <Show when={props.mark} fallback={<Badge tone={props.tone} color={props.color}>{props.label}</Badge>}>
      {(mark) => <StatusMark mark={mark()} tone={props.tone} color={props.color} label={props.label} />}
    </Show>
  );
}

/** The line in one column of a row: it runs past it, ends at it, or starts under its mark. */
type Rail = "runs" | "ends" | "starts" | undefined;

/** The lines of a row, one for each column it stands in from, and one more when its own parts follow it. */
const railsOf = (items: RowLine[], at: number, hasMark: boolean): Rail[] => {
  const level = items[at]?.level ?? 0;
  const rails = Array.from({ length: level }, (_, column): Rail => {
    const next = items.slice(at + 1).find((item) => (item.level ?? 0) <= column + 1);
    return next?.level === column + 1 ? "runs" : column === level - 1 ? "ends" : undefined;
  });
  return hasMark && (items[at + 1]?.level ?? 0) > level ? [...rails, "starts"] : rails;
};

/** Beside the links a line only passes. */
function Rails(props: { rails: Rail[]; beside?: "links" }) {
  return (
    <For each={props.rails}>
      {(rail, column) => (
        <Show when={rail && !(props.beside && rail === "ends")}>
          <span class="interspan-rows-rail" data-column={column() + 1} data-rail={rail} data-beside={props.beside} aria-hidden="true" />
        </Show>
      )}
    </For>
  );
}

/** Where the line turns to a part, in what leads its row. */
const Turn = (props: { level?: number }) => <Show when={props.level}><span class="interspan-rows-turn" aria-hidden="true" /></Show>;

function Line(props: { item: RowLine; rails: Rail[]; hasBrands: boolean; hasStatus: boolean }) {
  const unread = () => (props.item.badge?.tone === "unread" ? props.item.badge : undefined);
  const badge = () => (unread() ? undefined : props.item.badge);
  const lead = () => (props.hasBrands ? "brand" : props.hasStatus ? "status" : "body");
  return (
    <>
      <Rails rails={props.rails} />
      <Show when={props.hasBrands}>
        <span class="interspan-rows-brand" data-icon={flag(!props.item.avatar && !props.item.brand && props.item.icon !== undefined)} data-level={lead() === "brand" ? props.item.level : undefined}>
          <Turn level={lead() === "brand" ? props.item.level : undefined} />
          <Show
            when={props.item.avatar}
            fallback={<Show when={props.item.brand} fallback={props.item.icon}>{(brand) => <BrandMark name={brand()} />}</Show>}
          >
            {(person) => <Avatar {...person()} />}
          </Show>
        </span>
      </Show>
      <span class="interspan-rows-body" data-level={lead() === "body" ? props.item.level : undefined}>
        <Turn level={lead() === "body" ? props.item.level : undefined} />
        <span class="interspan-rows-text">
          <Show when={unread() || props.item.tag || props.item.kind} fallback={<span class="interspan-rows-title"><BeforeTitle issue={props.item.issue} />{props.item.title}</span>}>
            <span class="interspan-rows-head">
              <span class="interspan-rows-title"><BeforeTitle issue={props.item.issue} />{props.item.title}</span>
              <Show when={props.item.kind}>{(kind) => <span class="interspan-rows-kind" role="img" aria-label={kind().label} title={kind().label}>{kind().icon}</span>}</Show>
              <Show when={props.item.tag}>{(tag) => <Badge tone={tag().tone}>{tag().label}</Badge>}</Show>
              <Show when={unread()}>{(mark) => <Badge tone="unread">{mark().label}</Badge>}</Show>
            </span>
          </Show>
          <Show when={props.item.author} fallback={
            <Show when={props.item.description ?? props.item.detail}>
              <span class="interspan-rows-detail">{props.item.description ?? props.item.detail}</span>
            </Show>
          }>{(author) => (
            <span class="interspan-rows-detail" data-author="">
              <span>{author().name}</span>
              <AfterName tag={author().tag} />
              <Show when={props.item.description ?? props.item.detail}>{(words) => <span>{words()}</span>}</Show>
            </span>
          )}</Show>
        </span>
        <Show when={props.item.trail !== undefined || props.item.by || props.item.people?.list.length || props.item.meter || badge()}>
          <span class="interspan-rows-end">
            <Show when={props.item.by}>{(by) => <Avatar name={by().name} src={by().src} showName marks={<AfterName tag={by().tag} />} />}</Show>
            <Show when={props.item.people?.list.length ? props.item.people : undefined}>{(people) => <AvatarFaces people={people().list} label={people().label} />}</Show>
            <Show when={props.item.trail !== undefined}>
              <span class="interspan-rows-trail">{typeof props.item.trail === "number" ? props.item.trail.toLocaleString("en-US") : props.item.trail}</span>
            </Show>
            <Show when={props.item.meter}>{(meter) => <RowMeter {...meter()} />}</Show>
            <Show when={badge()}>{(shown) => <Badge tone={shown().tone} mark={shown().mark} color={shown().color}>{shown().label}</Badge>}</Show>
          </span>
        </Show>
      </span>
      {/* After the title, so a reader hears the name first. It stands before it. */}
      <Show when={props.hasStatus}>
        <span class="interspan-rows-status" data-level={lead() === "status" ? props.item.level : undefined}>
          <Turn level={lead() === "status" ? props.item.level : undefined} />
          <Show when={props.item.status}>{(status) => <RowStatus {...status()} />}</Show>
        </span>
      </Show>
    </>
  );
}

/** A limit at the end of a row. The numbers and the bars have one width, so they line up down the list. */
function RowMeter(props: { label: string; value: number; isOver?: boolean }) {
  const share = () => Math.min(1, Math.max(0, props.value));
  const tone = () => (share() >= 1 ? "error" : share() >= 0.8 || props.isOver ? "warning" : undefined);
  return (
    <span class="interspan-rows-meter" data-tone={tone()}>
      <span class="interspan-rows-trail">{props.label}</span>
      <span class="interspan-rows-meter-value">{Math.round(share() * 100)}%</span>
      <span class="interspan-rows-meter-bar" aria-hidden="true">
        <span class="interspan-rows-meter-fill" style={{ "inline-size": `${share() * 100}%` }} />
      </span>
    </span>
  );
}

/** A row's words in columns. The mark's column holds what tells the row apart: its own mark, or unread. */
function AcrossLine(props: { item: RowOpen }) {
  const unread = () => (props.item.badge?.tone === "unread" ? props.item.badge : undefined);
  const badge = () => (unread() ? undefined : props.item.badge);
  return (
    <span class="interspan-rows-line" data-unread={flag(unread() !== undefined)}>
      <span class="interspan-rows-mark">
        <Show
          when={props.item.avatar}
          fallback={<Show when={props.item.brand} fallback={props.item.icon}>{(brand) => <BrandMark name={brand()} />}</Show>}
        >
          {(person) => <Avatar {...person()} />}
        </Show>
        <Show when={unread()}>{(mark) => <Badge tone="unread">{mark().label}</Badge>}</Show>
      </span>
      <span class="interspan-rows-title"><BeforeTitle issue={props.item.issue} />{props.item.title}</span>
      <span class="interspan-rows-detail">
        <Show when={props.item.topic}>
          <span class="interspan-rows-topic">{props.item.topic}</span>
        </Show>
        {props.item.description ?? props.item.detail}
      </span>
      <span class="interspan-rows-note">{props.item.note}</span>
      <span class="interspan-rows-trail">
        <Show when={props.item.tag}>{(tag) => <Badge tone={tag().tone}>{tag().label}</Badge>}</Show>
        <Show when={badge()}>{(shown) => <Badge tone={shown().tone} mark={shown().mark} color={shown().color}>{shown().label}</Badge>}</Show>
        <Show when={props.item.status}>{(status) => <RowStatus {...status()} />}</Show>
        <Show when={props.item.by}>{(by) => <Avatar name={by().name} src={by().src} showName marks={<AfterName tag={by().tag} />} />}</Show>
        <Show when={props.item.people?.list.length ? props.item.people : undefined}>{(people) => <AvatarFaces people={people().list} label={people().label} />}</Show>
        {typeof props.item.trail === "number" ? props.item.trail.toLocaleString("en-US") : props.item.trail}
      </span>
    </span>
  );
}

/** Rows that each open something on a press, a dialog or a panel, and choose nothing: one button per row. */
export function OpenRows(props: OpenRowsProps) {
  let list!: HTMLUListElement;
  stacked(() => list);
  const hasBrands = () => props.items.some((item) => item.brand || item.avatar || item.icon);
  const hasStatus = () => !props.across && props.items.some((item) => item.status);
  return (
    <ul ref={list} class="interspan-rows" data-open="" data-across={flag(props.across)} data-compact={flag(props.compact)} data-status={hasStatus() ? statusColumn(props.items) : undefined} aria-label={props.label}>
      <Keyed each={props.items} by={(item) => item.id}>
        {(item, i) => (
          <Show
            when={item().actions?.length || item().menu?.length}
            fallback={
              <li data-links={flag(!!item().links?.length)}>
                <button type="button" aria-expanded={item().expanded} aria-current={props.current === item().id ? "true" : undefined} onClick={() => item().onOpen()}>
                  <Show when={props.across} fallback={<Line item={item()} rails={railsOf(props.items, i(), hasBrands() || hasStatus())} hasBrands={hasBrands()} hasStatus={hasStatus()} />}>
                    <AcrossLine item={item()} />
                  </Show>
                </button>
                <Show when={item().avatar?.preview}>{(preview) => <PartCard over={PERSON} focus="button">{preview()}</PartCard>}</Show>
                <RowLinks links={item().links} level={item().level} rails={railsOf(props.items, i(), hasBrands() || hasStatus())} hasBrands={hasBrands()} hasStatus={hasStatus()} />
              </li>
            }
          >
            <ActingRow item={item()} rails={railsOf(props.items, i(), hasBrands() || hasStatus())} isAcross={props.across === true} isCurrent={props.current === item().id} hasBrands={hasBrands()} hasStatus={hasStatus()} />
          </Show>
        )}
      </Keyed>
    </ul>
  );
}

const more = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M3 8h.01M8 8h.01M13 8h.01" /></svg>;

/** What belongs to a row, under its words. Beside the row's button, never in it, so each is a link of its own. */
function RowLinks(props: { links?: RowLink[]; rails: Rail[]; level?: number; hasBrands: boolean; hasStatus: boolean }) {
  return (
    <Show when={props.links?.length}>
      <Rails rails={props.rails} beside="links" />
      <span class="interspan-rows-links" data-brands={flag(props.hasBrands)} data-level={props.hasStatus ? undefined : props.level}>
        <For each={props.links}>
          {(link) =>
            link.href !== undefined ? (
              <Anchor {...opening({ href: link.href })} href={link.href} data-closed={flag(link.isClosed)} data-tone={link.tone} aria-label={link.name} title={link.name}>{link.icon}<span>{link.label}</span></Anchor>
            ) : (
              <button type="button" data-closed={flag(link.isClosed)} data-tone={link.tone} aria-label={link.name} title={link.name} onClick={() => link.onSelect()}>{link.icon}<span>{link.label}</span></button>
            )
          }
        </For>
      </span>
    </Show>
  );
}

/** How far a finger travels before the row follows it sideways, and the share of the row past which a swipe does the first action. */
const SLOP = 8;
const THROUGH = 0.55;
/** A swipe runs toward the start: left, or right where the words run right to left. */
const toward = (row: HTMLElement) => (getComputedStyle(row).direction === "rtl" ? -1 : 1);

/** A row with actions of its own. The row and each action are separate buttons, side by side, never one inside another. */
function ActingRow(props: { item: RowOpen; rails: Rail[]; isCurrent: boolean; isAcross: boolean; hasBrands: boolean; hasStatus: boolean }) {
  let row!: HTMLLIElement;
  let drag: { x: number; y: number; at: number; open: number; moved: boolean; sideways?: boolean } | null = null;
  let swiped = false;
  const actionsWidth = () => row.querySelector<HTMLElement>(".interspan-rows-actions")?.offsetWidth ?? 0;
  const slide = (x: number, follow: boolean) => {
    row.style.setProperty("--interspan-rows-swipe", `${x * toward(row)}px`);
    row.toggleAttribute("data-swiping", follow);
    row.toggleAttribute("data-swiped", x < 0 && !follow);
  };
  // A swiped row closes when anything else is touched.
  onMount(() => {
    const close = (e: PointerEvent) => {
      if (row.hasAttribute("data-swiped") && !row.contains(e.target as Node)) slide(0, false);
    };
    document.addEventListener("pointerdown", close, true);
    onCleanup(() => document.removeEventListener("pointerdown", close, true));
  });
  const onPointerDown = (e: PointerEvent) => {
    swiped = false;
    if (e.pointerType !== "touch" || !props.item.actions?.length) return;
    const open = row.hasAttribute("data-swiped") ? -actionsWidth() : 0;
    drag = { x: e.clientX, y: e.clientY, at: open, open, moved: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const d = drag;
    if (!d) return;
    const dx = (e.clientX - d.x) * toward(row);
    const dy = e.clientY - d.y;
    if (d.sideways === undefined) {
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      d.sideways = Math.abs(dx) > Math.abs(dy);
      if (!d.sideways) return;
      row.setPointerCapture(e.pointerId);
    }
    if (!d.sideways) return;
    d.moved = true;
    d.at = Math.min(0, Math.max(-row.offsetWidth, d.open + dx));
    slide(d.at, true);
  };
  const onPointerUp = () => {
    const d = drag;
    drag = null;
    if (!d?.moved) return;
    swiped = true;
    if (-d.at > row.offsetWidth * THROUGH) {
      slide(0, false);
      props.item.actions?.[0]?.onSelect();
    } else slide(-d.at > actionsWidth() / 2 ? -actionsWidth() : 0, false);
  };
  return (
    <li
      ref={row}
      data-actions=""
      data-links={flag(!!props.item.links?.length)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        drag = null;
        slide(0, false);
      }}
    >
      <button
        type="button"
        aria-expanded={props.item.expanded}
        aria-current={props.isCurrent ? "true" : undefined}
        onClick={() => {
          // The press that ends a swipe is not a press on the row.
          if (swiped) swiped = false;
          else if (row.hasAttribute("data-swiped")) slide(0, false);
          else props.item.onOpen();
        }}
      >
        <Show when={props.isAcross} fallback={<Line item={props.item} rails={props.rails} hasBrands={props.hasBrands} hasStatus={props.hasStatus} />}>
          <AcrossLine item={props.item} />
        </Show>
      </button>
      <span class="interspan-rows-actions">
        <For each={props.item.actions}>
          {(action) => (
            <Button
              variant="plain"
              icon={action.icon}
              label={action.label}
              onClick={() => {
                slide(0, false);
                action.onSelect();
              }}
            />
          )}
        </For>
        <Show when={props.item.menu?.length}>
          <Menu longPress={props.item.title} icon={more()} label={say("More")} align="end" items={props.item.menu ?? []} />
        </Show>
      </span>
      <Show when={props.item.avatar?.preview}>{(preview) => <PartCard over={PERSON} focus="button">{preview()}</PartCard>}</Show>
      <RowLinks links={props.item.links} level={props.item.level} rails={props.rails} hasBrands={props.hasBrands} hasStatus={props.hasStatus} />
    </li>
  );
}
