import { createSignal, For, onCleanup, onMount, Show, type JSX } from "solid-js";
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
export type PageFilter = Choice & { options: { value: string; label: string; icon?: JSX.Element }[] };
export type PageSearch = Choice & {
  /** The field's name, and that of the button that opens it on a phone, so a shortcut can find them. "search" when left out. */
  name?: string;
  placeholder: string;
  /** Keys pressed in the field, as the arrows that move through what it found. */
  onKeyDown?: (event: KeyboardEvent) => void;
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
/** A button as a row of the menu. */
const asRow = ({ name, icon, disabled, pending, href, onSelect }: PageAction): MenuItem => {
  const shared = { name, icon, disabled: disabled || pending, group: "actions" };
  return href !== undefined ? { ...shared, href } : { ...shared, onSelect };
};
const Search = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5" /><path d="m10.5 10.5 3.5 3.5" /></svg>;
const Close = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" /></svg>;
const Funnel = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 4.5h12M4.5 8h7M7 11.5h2" /></svg>;
const More = () => <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="3" cy="8" r="1.2" /><circle cx="8" cy="8" r="1.2" /><circle cx="13" cy="8" r="1.2" /></svg>;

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
  const [isPhone, setIsPhone] = createSignal(false);
  const [isSearching, setIsSearching] = createSignal(false);
  onMount(() => {
    const query = matchMedia(PHONE);
    const read = () => setIsPhone(query.matches);
    read();
    query.addEventListener("change", read);
    onCleanup(() => query.removeEventListener("change", read));
  });
  const filters = () => props.filters ?? [];
  const actions = () => props.actions ?? [];
  const more = () => props.more ?? [];
  const Views = () => <Show when={props.views}>{(views) => <Segmented label={views().label} value={views().value} options={views().options} onChange={(value) => views().onChange(value)} />}</Show>;
  const Typed = () => (
    <Show when={props.search}>
      {(search) => (
        <div class="interspan-page-actions-search" ref={(box) => isPhone() && isSearching() && queueMicrotask(() => box.querySelector("input")?.focus())}>
          <Field size="small" type="search" name={search().name ?? "search"} fill hideLabel label={search().label} placeholder={search().placeholder} value={search().value} onChange={(value) => search().onChange(value)} onKeyDown={(event) => search().onKeyDown?.(event)} />
        </div>
      )}
    </Show>
  );
  const isOpen = () => isSearching() || !!props.search?.value;
  const main = () => {
    const last = actions().at(-1);
    return last?.icon ? last : undefined;
  };
  const rest = (): MenuItem[] => [...(main() ? actions().slice(0, -1) : actions()).map(asRow), ...more()];
  return (
    <div class="interspan-page-actions">
      <Show
        when={isPhone()}
        fallback={
          <>
            <Views />
            <For each={filters()}>{(filter) => <Picker kind="one" label={filter.label} hideLabel steady value={filter.value} options={filter.options} onChange={filter.onChange} />}</For>
            <Typed />
            <For each={actions()}>
              {(action) => {
                const variant = action.primary ? "primary" : "secondary";
                return action.href !== undefined ? <Button size="small" variant={variant} disabled={action.disabled} href={action.href}>{action.name}</Button> : <Button size="small" variant={variant} disabled={action.disabled} pending={action.pending} aria-expanded={action.expanded} onClick={action.onSelect}>{action.name}</Button>;
              }}
            </For>
            <Show when={more().length}>
              <Menu label={say("More")} align="end" icon={<More />} items={more()} />
            </Show>
          </>
        }
      >
        <div class="interspan-page-actions-icons">
          <Show when={props.search}>
            {(search) => (
              <Button
                variant="plain"
                name={search().name ?? "search"}
                label={isOpen() ? say("Close search") : search().label}
                icon={isOpen() ? <Close /> : <Search />}
                onClick={() => {
                  const wasOpen = isOpen();
                  if (wasOpen && search().value) search().onChange("");
                  setIsSearching(!wasOpen);
                }}
              />
            )}
          </Show>
          <Show when={filters().length}>
            <span class="interspan-page-actions-filter" data-set={flag(filters().some((filter) => filter.value !== filter.options[0]?.value))}>
              <Menu label={say("Filters")} align="end" icon={<Funnel />} items={filters().map(({ label, ...filter }) => ({ name: label, ...filter }))} />
            </span>
          </Show>
          <Show when={main()} keyed>
            {(action) => (action.href !== undefined ? <Button variant="plain" label={action.name} icon={action.icon} href={action.href} disabled={action.disabled} /> : <Button variant="plain" label={action.name} icon={action.icon} disabled={action.disabled} pending={action.pending} aria-expanded={action.expanded} onClick={action.onSelect} />)}
          </Show>
          <Show when={rest().length}>
            <Menu label={say("More")} align="end" icon={<More />} items={rest()} />
          </Show>
        </div>
        <Show when={isOpen() && props.search}>
          <div class="interspan-page-actions-line"><Typed /></div>
        </Show>
        <Show when={props.views}>
          <div class="interspan-page-actions-line"><Views /></div>
        </Show>
      </Show>
    </div>
  );
}
