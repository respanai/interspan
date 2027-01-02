"use client";
import { useContext, useRef, useState, type ReactNode } from "react";
import { BeforeTitle, type Issue } from "./issue-key";
import type { RenameOptions } from "./rename";
import { HeadingLevel, HEADINGS, levelUnder, type HeadingTag } from "./heading-level";
import { Anchor } from "./link";
import { RenameInput } from "./rename-input";
import { keysOf } from "./keys";

export type HeadingFact = { name: string; value: ReactNode };
export type HeadingSize = "display" | "title" | "heading";
const LEVEL = { display: 1, title: 2, heading: 3 } as const;

/**
 * A title, the line that says what it is about and the actions that belong to it, set as one unit: the line stands
 * 24 under a page title and 16 under the others, and the actions sit on the title's line at the end.
 * Use it for every page and section title that has words or actions with it, so no page picks its own gap.
 * display is the page's title (h1), title a part of the page (h2), heading a group inside a part (h3). In a wide Section
 * it is read out at least one level under the section's name.
 */
export function Heading(props: {
  /** display when left out, and heading in a wide Section. */
  size?: HeadingSize;
  /** The level it is read out at, where the size alone would say the wrong one: h1 for the title-size name of an app's screen. */
  as?: HeadingTag;
  title: string;
  /** The issue it is about, before the title: how urgent it is and its key. Not part of what is renamed. */
  issue?: Issue;
  /** Before the title, for a page about a person: their Avatar, so that picture and name are one. */
  avatar?: ReactNode;
  /** Before the title, for a part about a brand or a service: its BrandMark. */
  icon?: ReactNode;
  /** Double click to edit in place. The same state can open it from an action or shortcut. */
  rename?: RenameOptions & { editing: boolean; onEditingChange: (editing: boolean) => void };
  /** Right after the title, for a person: what to know of them, as a Badge that says OOO. The title is cut before it is. */
  tag?: ReactNode;
  /** What it is or stands at, on the title's line: a Badge, a star. */
  badges?: ReactNode;
  /** One or two plain sentences. */
  description?: ReactNode;
  /** What there is to know of it at a glance, on one line under the title, the most important first. */
  facts?: HeadingFact[];
  /** Buttons for what the page or part is for. One primary at most. A ControlColumn last keeps a time range over a Toolbar's end. */
  actions?: ReactNode;
  /** A page title's filters and search: what shapes the list under it, on its own lines under the title. In an app,
   * pickers alone stand on the title's line from a tablet up, before the actions. There the
   * title and its tools hold at the window's top while the work scrolls. */
  tools?: ReactNode;
  /** Where a screen in an app was opened from, such as its list: an arrow before the title. `name` is what it goes to. On a phone
   * whose header stands in the title's row a swipe goes there instead, and the arrow is only read out. */
  back?: { name: string; href: string };
  id?: string;
}) {
  const keys = keysOf((props.facts ?? []).map((fact) => fact.name));
  const level = useContext(HeadingLevel);
  const size = props.size ?? (level ? "heading" : "display");
  const Tag = props.as ?? HEADINGS[levelUnder(level, LEVEL[size])];
  const heading = useRef<HTMLHeadingElement>(null);
  const [error, setError] = useState("");
  const rename = props.rename;
  const finish = (focus: boolean) => {
    setError("");
    rename?.onEditingChange(false);
    if (focus) heading.current?.focus({ preventScroll: true });
  };
  const title = (
    <Tag className="interspan-heading-title" id={props.id} ref={heading}
      tabIndex={rename ? -1 : undefined}
      onDoubleClick={rename && !rename.editing ? event => {
        if (event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        rename.onEditingChange(true);
      } : undefined}
      onKeyDown={rename && !rename.editing ? event => {
        if (event.key === "F2") {
          event.preventDefault();
          rename.onEditingChange(true);
        }
      } : undefined}
    >
      {rename?.editing ? <>
        <span aria-hidden="true" className="interspan-rename-sizer">{props.title}</span>
        <RenameInput value={props.title} options={rename} onClose={finish} onError={setError} />
      </> : <><BeforeTitle issue={props.issue} />{props.title}</>}
    </Tag>
  );
  return (
    <div className="interspan-heading" data-size={size} data-back={props.back ? "" : undefined} data-page-title={Tag === "h1" ? "" : undefined}>
      {props.back ? <Anchor className="interspan-heading-back" href={props.back.href} aria-label={props.back.name}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 3 2 8l5 5M2 8h12" /></svg></Anchor> : null}
      {props.avatar || props.icon || props.tag || props.badges ? (
        <div className="interspan-heading-name" data-avatar={props.avatar ? "" : undefined}>
          {props.avatar}
          {props.icon ? <span className="interspan-heading-icon" aria-hidden="true">{props.icon}</span> : null}
          {title}
          {props.tag ? <span className="interspan-after-name">{props.tag}</span> : null}
          {props.badges ? <div className="interspan-heading-badges">{props.badges}</div> : null}
        </div>
      ) : (
        title
      )}
      {props.actions ? <div className="interspan-heading-actions">{props.actions}</div> : null}
      {rename?.editing && error ? <span role="alert" className="interspan-rename-error">{error}</span> : null}
      {props.description ? <p className="interspan-heading-description">{props.description}</p> : null}
      {props.facts?.length ? (
        <dl className="interspan-heading-facts">
          {props.facts.map((fact, i) => (
            <div key={keys[i]}>
              <dt>{fact.name}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {props.tools ? <div className="interspan-heading-tools">{props.tools}</div> : null}
    </div>
  );
}
