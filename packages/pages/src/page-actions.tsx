"use client";
import { useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "./button";
import { Field } from "./field";
import { flag } from "./flag";
import { Menu, type MenuAction, type MenuItem } from "./menu";
import { Picker } from "./picker";
import { Segmented } from "./segmented";
import { say } from "./words";

type Choice = {
  /** What it is, in a few words. Read out where it is not shown. */
  label: string;
  value: string;
  onChange: (value: string) => void;
};
/** Which part of the page is open: All, Mine, Done. On a phone it keeps a line of its own under the title. */
export type PageViews = Choice & { options: { value: string; label: string }[] };
/** One choice that narrows the page. Its first option lets everything through. */
export type PageFilter = Choice & { options: { value: string; label: string; icon?: ReactNode }[] };
export type PageSearch = Choice & {
  /** The field's name, and that of the button that opens it on a phone, so a shortcut can find them. "search" when left out. */
  name?: string;
  placeholder: string;
  /** Keys pressed in the field, as the arrows that move through what it found. */
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
};
/** A button for what the page is for. `primary`: the one filled action in view. `icon` stands in for it on a phone. */
export type PageAction = Pick<MenuAction, "name" | "icon" | "disabled"> & { primary?: boolean } & (
    | { href: string; onSelect?: never; pending?: never; expanded?: never }
    | {
        onSelect: () => void;
        href?: never;
        /** It is running. */
        pending?: boolean;
        /** Whether the panel it opens is open. */
        expanded?: boolean;
      }
  );

const PHONE = "(max-width: 639px)";
const watchPhone = (change: () => void) => {
  const query = matchMedia(PHONE);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};
/** A button as a row of the menu. */
const asRow = ({ name, icon, disabled, pending, href, onSelect }: PageAction): MenuItem => {
  const shared = { name, icon, disabled: disabled || pending, group: "actions" };
  return href !== undefined ? { ...shared, href } : { ...shared, onSelect };
};
const SEARCH = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3.5 3.5" /></svg>;
const CLOSE = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" /></svg>;
const FILTER = <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M2 4.5h12M4.5 8h7M7 11.5h2" /></svg>;
const MORE = <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1.2" /><circle cx="8" cy="8" r="1.2" /><circle cx="13" cy="8" r="1.2" /></svg>;

/**
 * What a page can do, on its title's line: put it in a page Heading's `actions`. Every page has the same things in the same
 * place and order: its views, its filters, its search, its buttons, then a menu of the rest.
 * On a phone they are icons on that line: the search opens a field under the title, the filters are one menu with a mark
 * while any is set, the last button is its icon, and the others go in the menu of the rest.
 */
export function PageActions(props: {
  views?: PageViews;
  filters?: PageFilter[];
  search?: PageSearch;
  /** Most used last, where the line ends. */
  actions?: PageAction[];
  /** What is used less, in a menu at the end. */
  more?: MenuItem[];
}) {
  const isPhone = useSyncExternalStore(watchPhone, () => matchMedia(PHONE).matches, () => false);
  const [isSearching, setIsSearching] = useState(false);
  const { views, search, filters = [], actions = [], more = [] } = props;
  const choice = views ? <Segmented label={views.label} value={views.value} options={views.options} onChange={views.onChange} /> : null;
  const field = search ? (
    <div className="interspan-page-actions-search">
      <Field size="small" type="search" name={search.name ?? "search"} fill hideLabel autoFocus={isPhone && isSearching} label={search.label} placeholder={search.placeholder} value={search.value} onChange={search.onChange} onKeyDown={search.onKeyDown} />
    </div>
  ) : null;

  if (!isPhone)
    return (
      <div className="interspan-page-actions">
        {choice}
        {filters.map((filter) => (
          <Picker key={filter.label} kind="one" label={filter.label} hideLabel steady value={filter.value} options={filter.options} onChange={filter.onChange} />
        ))}
        {field}
        {actions.map((action) => {
          const shared = { size: "small", variant: action.primary ? "primary" : "secondary", disabled: action.disabled, children: action.name } as const;
          return action.href !== undefined ? <Button key={action.name} {...shared} href={action.href} /> : <Button key={action.name} {...shared} pending={action.pending} aria-expanded={action.expanded} onClick={action.onSelect} />;
        })}
        {more.length ? <Menu label={say("More")} align="end" icon={MORE} items={more} /> : null}
      </div>
    );

  const isOpen = isSearching || !!search?.value;
  const last = actions.at(-1);
  const main = last?.icon ? last : undefined;
  const rest: MenuItem[] = [...(main ? actions.slice(0, -1) : actions).map(asRow), ...more];
  return (
    <div className="interspan-page-actions">
      <div className="interspan-page-actions-icons">
        {search ? (
          <Button
            variant="plain"
            name={search.name ?? "search"}
            label={isOpen ? say("Close search") : search.label}
            icon={isOpen ? CLOSE : SEARCH}
            onClick={() => {
              if (isOpen && search.value) search.onChange("");
              setIsSearching(!isOpen);
            }}
          />
        ) : null}
        {filters.length ? (
          <span className="interspan-page-actions-filter" data-set={flag(filters.some((filter) => filter.value !== filter.options[0]?.value))}>
            <Menu label={say("Filters")} align="end" icon={FILTER} items={filters.map(({ label, ...filter }) => ({ name: label, ...filter }))} />
          </span>
        ) : null}
        {main ? main.href !== undefined ? <Button variant="plain" label={main.name} icon={main.icon} href={main.href} disabled={main.disabled} /> : <Button variant="plain" label={main.name} icon={main.icon} disabled={main.disabled} pending={main.pending} aria-expanded={main.expanded} onClick={main.onSelect} /> : null}
        {rest.length ? <Menu label={say("More")} align="end" icon={MORE} items={rest} /> : null}
      </div>
      {isOpen && field ? <div className="interspan-page-actions-line">{field}</div> : null}
      {choice ? <div className="interspan-page-actions-line">{choice}</div> : null}
    </div>
  );
}
