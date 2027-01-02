import { children, createEffect, createMemo, createSignal, createUniqueId, on, onCleanup, onMount, Show, untrack, type JSX } from "solid-js";
import { BeforeTitle, type Issue } from "./issue-key";
import { Keyed } from "./keyed";
import { flag } from "./flag";
import { holdPage } from "./hold";
import { watchKeyboard } from "./keyboard";
import { scrollState } from "./scroll-state";
import { Avatar, type Presence } from "./avatar";
import { Anchor, Link } from "./link";
import type { ModeName } from "./tokens";
import { Text } from "./text";
import { UpdateButton, type PageUpdate } from "./update-button";
import { Button } from "./button";
import { ModeSwitch } from "./mode-switch";
import { ThemeScene } from "./theme";
import { AccountMenu, AppMenu, Menu, type MenuAction, type MenuItem } from "./menu";
import { AfterName, Badge, Method, type BadgeTone, type HttpMethod, type NameTag } from "./badge";
import { ScopePicker, type ProjectScope } from "./scope-picker";
import { zoomAt } from "./zoom";
import { showCurrent, swipeMenu } from "./menu-swipe";
import { observeAppScroll } from "./page-scroll";
import type { RenameOptions } from "./rename";
import { RenameInput } from "./rename-input";
import { NONE_AWAY, showUnread, watchUnread, type UnreadAway } from "./unread-rows";
import { say } from "./words";

/** A page in the contents, or a folder of them that opens and closes. An endpoint's page takes its `method`, shown after the name.
 * A page with `items` holds pages under it, shown while you are on it or one of them, or always with `open`, as a channel's
 * threads. An `icon` (16, drawn in currentColor) leads the name; in an app's sidebar every row of a list keeps the icon's room once one has it. A `tag` stands
 * right after the name and says what to know of whose page it is, as OOO; an `issue` stands before it, how urgent it is and its key; `trail`, a word or two such as how long ago, and a `badge` end the row. An unread badge sets
 * the name in bold ink; `strong` does so without one, for a page whose icon already says that it waits for you. */
export type NavItem =
  | { name: string; href: string; actions?: MenuItem[]; onRename?: () => void; rename?: RenameOptions; method?: HttpMethod; icon?: JSX.Element; issue?: Issue; tag?: NameTag; trail?: string; badge?: { label: string; tone: BadgeTone }; strong?: true; items?: NavItem[]; open?: true }
  | { name: string; items: NavItem[]; icon?: JSX.Element; badge?: { label: string; tone: BadgeTone }; href?: never; method?: never; tag?: never; trail?: never };
/** A named group of the contents. With `href` its name is a link too, to the group's own page. With `open` and
 * `onOpenChange` its name opens and closes it, and the page keeps which. Closed, it still shows the page you are on and the
 * pages that wait for you: a badge with the tone unread, warning or error. */
export type NavGroup = {
  name: string;
  items: NavItem[];
  /** Show an add button beside the heading, including in the mobile menu. */
  onAction?: () => void;
  actionLabel?: string;
  /** What can be done with the group itself: a menu beside its name, also on right click. */
  actions?: MenuItem[];
} & ({ href?: string; open?: never; onOpenChange?: never } | { open: boolean; onOpenChange: (open: boolean) => void; href?: never });
/** A named group of plain links, such as a footer column. */
export type LinkGroup = { name: string; items: { name: string; href: string }[] };

const pagesOf = (items: NavItem[]): string[] =>
  items.flatMap((i) => [...(i.href === undefined ? [] : [i.href]), ...(i.items ? pagesOf(i.items) : [])]);

/** Whether a page stays in view while its group is closed: it is the one you are on, or something in it waits for you. */
const isKept = (item: NavItem, here: string | undefined): boolean =>
  ["unread", "attention", "warning", "error"].includes(item.badge?.tone ?? "") ||
  (here !== undefined && pagesOf([item]).includes(here)) ||
  ((item.href === undefined || !!item.open) && !!item.items?.some((i) => isKept(i, here)));

/** Which page in the contents is this one: its own address, else the deepest page whose address it sits under
 * (/docs/gateway/ for /docs/gateway/limits/), so a page left out of the contents still marks where it belongs. */
function hereIn(groups: NavGroup[], current: string) {
  const pages = groups.flatMap((g) => pagesOf(g.items));
  if (pages.includes(current)) return current;
  return pages.filter((h) => h !== "/" && current.startsWith(h)).sort((a, b) => b.length - a.length)[0];
}

/** One of the site's main places, on the right of the header. `unread` is how much is new there: in a sidebar or a menu the
 * name stands out as an unread row's does, and the count and the unread mark end the row. At 0 it is a row like the others.
 * `actions` open there when a finger rests on the row. With a pointer a right click stays the browser's, as on any link. */
export type HeaderLink = { name: string; href: string; icon?: JSX.Element; current?: boolean; unread?: number; actions?: MenuItem[] };

/** regular is 15 high, large 20, for a wordmark such as one drawn 96 by 20. */
export type LogoSize = "regular" | "large";

/** The apps one sign-in reaches, such as a model's console and a gateway: `current` is the href of the one you are in.
 * The others open in place, as one product. */
export type AppSwitch = { items: { name: string; href: string }[]; current: string };

/** A row at the foot of an app's sidebar, above the account: a page with `href` (Docs, Support), or with `onSelect` a step
 * done here ("Retry connection"), a button that looks the same. The page `nav.current` names is the one you are on. */
export type SecondaryLink = { name: string; icon?: JSX.Element } & ({ href: string; onSelect?: never } | { onSelect: () => void; href?: never });

/** The workspace in brief, at the foot of an app's sidebar: up to two figures (what is left, what is spent) that lead to
 * the page they are read on, and the other app this sign-in reaches, one press away. A figure still being read has no
 * `value`: its line keeps its place. `tone` is for a figure that needs something done: a balance low or run out. */
export type SidebarCard = {
  href: string;
  figures: { name: string; value?: string; tone?: "warning" | "error" }[];
  /** The other app. It opens in place. */
  app?: { name: string; href: string };
};

/** Who is signed in (`name`, often the email) and what the account does: Settings, Sign out. Sign out that posts to the
 * server is `{ name: "Sign out", form: "<id of its form>" }`. */
export type Account = { name: string; /** Their own page, such as their profile: the picture and name lead there, and in a phone's menu they are its first row. */ href?: string; /** Their picture before the name. Without `src`, their initials. */ avatar?: { src?: string; /** Whether they are here now, as on an Avatar. */ presence?: Presence }; /** Right after the name: what to know of them, as OOO. */ tag?: NameTag; items: MenuAction[] };

/** The logo and where it leads: usually the owner's main site. The logo, an svg or img, sits at the header's logo height and on the name's baseline. */
export type Brand = {
  logo: JSX.Element;
  href: string;
  label: string;
  logoSize?: LogoSize;
  /** Where a logo's parts stand, in logo heights: how wide the mark at its start is, and how far in its name starts. In a sidebar whose rows have icons, the mark centers over them and the name starts where their words do. */
  mark?: { width: number; name: number };
};

/** Whether an app's sidebar is open, and what to do when its handle is pressed. The app keeps which. */
export type SidebarState = { open: boolean; onOpenChange: (open: boolean) => void };

/** Who makes the site: their logo after the site's own name in the header, past a hairline, smaller and soft. `label` is read out. */
export type Maker = { logo: JSX.Element; href: string; label: string };

/** A link to the site's place elsewhere, such as its GitHub. With an icon it shows the icon alone and reads out the name. A count follows it, muted: GitHub stars, "1.2K". */
export type SocialLink = { name: string; href: string; icon?: JSX.Element; count?: string };
/** The old name of SocialLink. */
export type FooterSocial = SocialLink;

/** A link on the foot's closing line, or with onClick a button in the same style: "Cookie settings". */
export type FooterLink = { name: string; href: string; onClick?: never } | { name: string; onClick: () => void; href?: never };

// The menu takes over from the side contents under the desktop width, and from the header's links under the phone width.
// CSS cannot read a variable in a query, so these follow breakpoint in tokens.ts.
const UNDER_DESKTOP = "(max-width: 1099px)";
const UNDER_PHONE = "(max-width: 639px)";

/** Icon links, soft, ink under a pointer. An icon link reads out its name and count. */
function SocialList(props: { class: string; items: SocialLink[] }) {
  return (
    <ul class={props.class}>
      <Keyed each={props.items} by={(s) => s.name}>
        {(s) => (
          <li>
            <Anchor href={s().href} aria-label={s().icon ? [s().name, s().count].filter(Boolean).join(" ") : undefined} data-icon={s().icon ? "" : undefined}>
              {s().icon ?? s().name}
              <Show when={s().count}>
                <span class="interspan-footer-count">{s().count}</span>
              </Show>
            </Anchor>
          </li>
        )}
      </Keyed>
    </ul>
  );
}

/** A list of links in the Nav's own style. The page you are on is in ink. */
function NavList(props: { items: HeaderLink[] }) {
  return (
    <ul data-places="">
      <Keyed each={props.items} by={(i) => i.name}>
        {(i) => (
          <li>
            <Anchor href={i().href} aria-current={i().current ? "page" : undefined} data-icon={flag(!!i().icon)} data-badge={flag(!!i().unread)}>
              {i().icon ? <span class="interspan-nav-icon" aria-hidden="true">{i().icon}</span> : null}
              {i().icon || i().unread ? <span>{i().name}</span> : i().name}
              <Show when={i().unread}>
                <span class="interspan-nav-badge">
                  <span class="interspan-nav-count">{i().unread! > 99 ? "99+" : i().unread}</span>
                  <Badge tone="unread">{say("Unread")}</Badge>
                </span>
              </Show>
            </Anchor>
            <Show when={i().actions?.length}><NavActions name={i().name} items={i().actions!} isTouchOnly /></Show>
          </li>
        )}
      </Keyed>
    </ul>
  );
}

/** The contents as a tree: pages, and folders that open and close. A folder holding this page starts open. */
/** A group's name over its items: quiet, and a link to the group's own page when it has one. */
function NavName(props: { group: NavGroup; list: string; isAlone: boolean; closeMenu?: () => void }) {
  // A group with no name and nothing to add is its rows alone, with no empty line over them.
  return (
    <Show when={props.group.name || props.group.onAction}>
    <div
      class="interspan-nav-name"
      data-alone={flag(props.isAlone)}
      onContextMenu={(event) => { if (props.group.actions?.length) navContext(event); }}
      onKeyDown={(event) => { if (props.group.actions?.length && isMenuKey(event)) navContext(event); }}
    >
      <Text as="div" size="label" tone="secondary">
        <Show
          when={props.group.open !== undefined}
          fallback={
            <Show when={props.group.href} fallback={props.group.name}>
              {(href) => <Anchor href={href()}>{props.group.name}</Anchor>}
            </Show>
          }
        >
          <button type="button" class="interspan-nav-fold" aria-expanded={!!props.group.open} aria-controls={props.list} onClick={() => props.group.onOpenChange?.(!props.group.open)}>
            <span>{props.group.name}</span>
            <span class="interspan-nav-folder-arrow" aria-hidden="true" />
          </button>
        </Show>
      </Text>
      <Show when={props.group.actions?.length}>
        <NavActions name={props.group.name} items={props.group.actions!} />
      </Show>
      {props.group.onAction ? (
        <Button
          size="small"
          variant="plain"
          label={props.group.actionLabel ?? say("Add to {name}", { name: props.group.name })}
          onClick={() => {
            props.closeMenu?.();
            props.group.onAction?.();
          }}
          icon={<svg viewBox="0 0 16 16" aria-hidden="true" stroke="currentColor" stroke-width="1.5">
            <path d="M8 2v12M2 8h12" />
          </svg>}
        />
      ) : null}
    </div>
    </Show>
  );
}

/** A group: its name over its pages. Closed, the pages not kept in view are hidden, never taken out, so a folder in it stays
 * as it was left. */
/** How many unread rows of a list are out of sight. */
function unreadAway(list: () => HTMLElement | undefined) {
  const [away, setAway] = createSignal<UnreadAway>(NONE_AWAY);
  onMount(() => {
    const el = list();
    if (el) onCleanup(watchUnread(el, setAway));
  });
  return away;
}

/** Says that unread rows wait over or under what the list shows, and goes to the nearest. It lies over the rows and moves none. */
function UnreadAt(props: { where: keyof UnreadAway; list: () => HTMLElement | undefined; away: UnreadAway }) {
  const count = () => props.away[props.where];
  return (
    <div class="interspan-nav-unseen" data-where={props.where}>
      <Show when={count()}>
        <Button
          size="small"
          variant="primary"
          leftIcon={<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d={props.where === "above" ? "M8 14V3M3.5 7.5 8 3l4.5 4.5" : "M8 2v11M3.5 8.5 8 13l4.5-4.5"} /></svg>}
          onClick={(event) => {
            const list = props.list();
            if (list) showUnread(list, props.where, event.detail === 0);
          }}
        >
          {say("{count} new", { count: count() })}
        </Button>
      </Show>
    </div>
  );
}

function NavSection(props: { group: NavGroup; here: string | undefined; closeMenu?: () => void }) {
  const list = createUniqueId();
  const isClosed = () => props.group.open === false;
  return (
    <div>
      <NavName group={props.group} list={list} isAlone={isClosed() && !props.group.items.some((i) => isKept(i, props.here))} closeMenu={props.closeMenu} />
      <NavTree id={list} items={props.group.items} here={props.here} isClosed={isClosed()} />
    </div>
  );
}

/** The brand, the site's name and who makes it: the header's start, and the sidebar's top. */
function HomeMark(props: { brand: Brand; home: string; name?: string; maker?: Maker; apps?: AppSwitch; scope?: ProjectScope }) {
  return (
    <div
      class="interspan-header-home"
      data-logo={props.brand.logoSize ?? "regular"}
      data-mark={flag(props.brand.mark !== undefined)}
      style={{ "--interspan-logo-mark": props.brand.mark?.width, "--interspan-logo-name": props.brand.mark?.name }}
    >
      <Anchor href={props.brand.href} aria-label={props.brand.label}>
        {props.brand.logo}
      </Anchor>
      <Show
        when={props.apps}
        fallback={
          <Show when={props.name}>
            <Anchor href={props.home}>
              <Text as="span" size="body">
                {props.name}
              </Text>
            </Anchor>
          </Show>
        }
      >
        {(apps) => <AppMenu items={apps().items} current={apps().current} />}
      </Show>
      <Show when={props.scope}>{(scope) => <ScopePicker scope={scope()} />}</Show>
      <Show when={props.maker}>
        {(maker) => (
          <>
            <span class="interspan-header-rule" aria-hidden="true" />
            <Anchor href={maker().href} class="interspan-header-maker" aria-label={maker().label}>
              {maker().logo}
            </Anchor>
          </>
        )}
      </Show>
    </div>
  );
}

/** The apps one sign-in reaches, as rows under the brand: the one you are in in ink, each other ending in the arrow that says
 * it leaves for another app. They open in place. */
function AppRows(props: { apps: AppSwitch }) {
  return (
    <nav class="interspan-nav interspan-apps" aria-label={say("Apps")}>
      <ul>
        <Keyed each={props.apps.items} by={(a) => a.href}>
          {(a) => (
            <li>
              <Anchor href={a().href} aria-current={a().href === props.apps.current ? "true" : undefined}>
                <span class="interspan-apps-name">{a().name}</span>
                <Show when={a().href !== props.apps.current}>
                  <span class="interspan-apps-mark" aria-hidden="true">
                    ↗
                  </span>
                </Show>
              </Anchor>
            </li>
          )}
        </Keyed>
      </ul>
    </nav>
  );
}

/** What the account does, as the menu's rows: a place is a link, a step done here a button, Sign out a form's submit. With
 * an `href`, whose account it is comes first, as the link to their own page. */
function AccountRows(props: { account: Account }) {
  const words = (i: MenuAction) => (
    <Show when={i.icon} fallback={i.name}>
      <span class="interspan-nav-icon" aria-hidden="true">{i.icon}</span>
      <span>{i.name}</span>
    </Show>
  );
  return (
    <nav class="interspan-nav" aria-label={say("Account")}>
      <ul>
        <Show when={props.account.href}>
          {(href) => (
            <li class="interspan-menu-me">
              <Anchor href={href()} data-icon={flag(!!props.account.avatar)} data-tag={props.account.tag ? "" : undefined}>
                <Show when={props.account.avatar}>{(avatar) => <span class="interspan-nav-icon" aria-hidden="true"><Avatar name={props.account.name} {...avatar()} /></span>}</Show>
                <span>{props.account.name}</span>
                <AfterName tag={props.account.tag} />
              </Anchor>
            </li>
          )}
        </Show>
        <Keyed each={props.account.items} by={(i) => i.name}>
          {(i) => (
            <li>
              {i().href ? (
                <Anchor href={i().href ?? ""} data-icon={flag(!!i().icon)}>{words(i())}</Anchor>
              ) : i().form ? (
                <button type="submit" form={i().form} disabled={i().disabled} data-icon={flag(!!i().icon)}>
                  {words(i())}
                </button>
              ) : (
                <button type="button" onClick={() => i().onSelect?.()} disabled={i().disabled} data-icon={flag(!!i().icon)}>
                  {words(i())}
                </button>
              )}
            </li>
          )}
        </Keyed>
      </ul>
    </nav>
  );
}

/** Rows that leave the work for a moment, at the foot of an app's sidebar above the account: Docs, Support, What's new.
 * One off the site ends in ↗ and opens in a new tab. */
function SecondaryRows(props: { items: SecondaryLink[]; current?: string; closeMenu?: () => void }) {
  const words = (l: SecondaryLink) => (
    <>
      {l.icon ? <span class="interspan-nav-icon" aria-hidden="true">{l.icon}</span> : null}
      <span class="interspan-apps-name">{l.name}</span>
    </>
  );
  return (
    <nav class="interspan-nav interspan-sidebar-links" aria-label={say("More")}>
      <ul>
        <Keyed each={props.items} by={(l) => l.href ?? l.name}>
          {(l) => {
            const href = () => l().href ?? "";
            const isOut = () => /^https?:\/\//.test(href());
            return (
              <li>
                <Show
                  when={l().href === undefined}
                  fallback={
                    <Anchor href={href()} aria-current={href() === props.current ? "page" : undefined} data-icon={flag(!!l().icon)} target={isOut() ? "_blank" : undefined} rel={isOut() ? "noreferrer" : undefined}>
                      {words(l())}
                      <Show when={isOut()}>
                        <span class="interspan-apps-mark" aria-hidden="true">
                          ↗
                        </span>
                      </Show>
                    </Anchor>
                  }
                >
                  <button
                    type="button"
                    data-icon={flag(!!l().icon)}
                    onClick={() => {
                      props.closeMenu?.();
                      l().onSelect?.();
                    }}
                  >
                    {words(l())}
                  </button>
                </Show>
              </li>
            );
          }}
        </Keyed>
      </ul>
    </nav>
  );
}

/** The workspace's card (SidebarCard): its figures as one link, then the way to the other app. */
function CardRows(props: { card: SidebarCard }) {
  return (
    <div class="interspan-sidebar-card">
      <Anchor href={props.card.href}>
        <Keyed each={props.card.figures} by={(f) => f.name}>
          {(f) => (
            <span class="interspan-sidebar-card-line">
              <span>{f().name}</span>
              <span class="interspan-sidebar-card-value" data-tone={f().tone}>{f().value}</span>
            </span>
          )}
        </Keyed>
      </Anchor>
      <Show when={props.card.app}>
        {(app) => (
          <Anchor href={app().href} class="interspan-sidebar-card-switch">
            <span class="interspan-sidebar-card-line">
              <span>{app().name}</span>
              <span aria-hidden="true">↗</span>
            </span>
          </Anchor>
        )}
      </Show>
    </div>
  );
}

/** The handle at the sidebar's edge: a short bar that turns into an arrow under a pointer, and closes or opens the sidebar.
 * It stands in the page's margin, over no row and no work, and stays where a hand left it when the sidebar goes. */
function SidebarHandle(props: { sidebar: SidebarState }) {
  let handle!: HTMLButtonElement;
  // Closed from within, by a menu or a key, the keyboard goes to the way back.
  createEffect(() => {
    if (!props.sidebar.open && handle.parentElement?.querySelector(":scope > .interspan-sidebar")?.contains(document.activeElement)) handle.focus({ preventScroll: true });
  });
  return <button ref={handle} type="button" class="interspan-sidebar-handle" aria-label={props.sidebar.open ? say("Close sidebar") : say("Open sidebar")} onClick={() => props.sidebar.onOpenChange(!props.sidebar.open)} />;
}

/** An app's sidebar (Page header="side"), as the best app sidebars hold it: the logo and the app switch on one line, the
 * search and actions, the places as rows and the contents' groups, then at its foot the secondary rows (Docs) and the
 * account. No mode switch: an app keeps the mode in its Settings (ModeSetting). It keeps the window's height and scrolls
 * on its own. */
function PageSidebar(props: {
  sidebarSearch?: "row" | "brand";
  /** Left out under a bar that holds it. */
  brand?: Brand;
  home: string;
  name?: string;
  maker?: Maker;
  links?: HeaderLink[];
  social?: SocialLink[];
  search?: JSX.Element;
  actions?: JSX.Element;
  nav?: { groups: NavGroup[]; current: string };
  apps?: AppSwitch;
  secondary?: SecondaryLink[];
  card?: SidebarCard;
  /** A new version of the app waits. */
  update?: PageUpdate;
  scope?: ProjectScope;
  account?: Account;
}) {
  const here = () => (props.nav ? hereIn(props.nav.groups, props.nav.current) : undefined);
  let places!: HTMLElement;
  scrollState(() => places);
  const away = unreadAway(() => places);
  const brand = () => <Show when={props.brand}>{(own) => <HomeMark brand={own()} home={props.home} name={props.name} maker={props.maker} apps={props.apps} />}</Show>;
  const atBrand = () => props.sidebarSearch === "brand" && "search" in props;
  return (
    <aside class="interspan-sidebar">
      <Show when={atBrand()} fallback={brand()}>
        <div class="interspan-sidebar-brand">{brand()}{props.search}</div>
      </Show>
      <Show when={props.scope}>{(scope) => <ScopePicker scope={scope()} />}</Show>
      <Show when={(!atBrand() && "search" in props) || "actions" in props}>
        <div class="interspan-sidebar-tools">
          <Show when={!atBrand()}>{props.search}</Show>
          <Show when={"actions" in props}>
            <div class="interspan-sidebar-actions">{props.actions}</div>
          </Show>
        </div>
      </Show>
      <nav ref={places} class="interspan-nav interspan-scroll" data-axis="y" aria-label={say("Site")}>
        <UnreadAt where="above" list={() => places} away={away()} />
        <Show when={props.links?.length}>
          <NavList items={props.links ?? []} />
        </Show>
        <Keyed each={props.nav?.groups} by={(g) => g.name}>
          {(g) => (
            <NavSection group={g()} here={here()} />
          )}
        </Keyed>
        <UnreadAt where="below" list={() => places} away={away()} />
      </nav>
      <Show when={props.secondary?.length}>
        <SecondaryRows items={props.secondary ?? []} current={props.nav?.current} />
      </Show>
      <Show when={props.card}>{(card) => <CardRows card={card()} />}</Show>
      <Show when={props.update}>{(update) => <UpdateButton update={update()} place="row" />}</Show>
      <Show when={props.account || props.social?.length}>
        <div class="interspan-sidebar-foot">
          <Show when={props.account}>{(account) => <AccountMenu name={account().name} href={account().href} avatar={account().avatar} tag={account().tag} items={account().items} />}</Show>
          <Show when={props.social?.length}>
            <SocialList class="interspan-header-social" items={props.social ?? []} />
          </Show>
        </div>
      </Show>
    </aside>
  );
}

function NavTree(props: { id?: string; items: NavItem[]; here: string | undefined; isClosed?: boolean }) {
  const isHidden = (i: NavItem) => !!props.isClosed && !isKept(i, props.here);
  return (
    <ul id={props.id} hidden={props.isClosed && props.items.every(isHidden)}>
      <Keyed each={props.items} by={(i) => i.href ?? i.name}>
        {(i) => (
          <Show when={i().href !== undefined} fallback={<NavFolder name={i().name} icon={i().icon} badge={i().badge} items={i().items ?? []} here={props.here} isHidden={isHidden(i())} />}>
            <NavPage item={i() as Extract<NavItem, { href: string }>} here={props.here} isHidden={isHidden(i())} isClosed={props.isClosed} />
          </Show>
        )}
      </Keyed>
    </ul>
  );
}

/** The menu of a row or of a group, beside its name. */
function NavActions(props: { name: string; items: MenuItem[]; isTouchOnly?: boolean }) {
  return (
    <span class="interspan-nav-actions" data-touch-only={flag(props.isTouchOnly)}>
      <Menu longPress={props.name} label={say("Actions for {name}", { name: props.name })} items={props.items} icon={
        <svg viewBox="0 0 16 16" fill="currentColor">
          <circle cx="3" cy="8" r="1.25" /><circle cx="8" cy="8" r="1.25" /><circle cx="13" cy="8" r="1.25" />
        </svg>
      } />
    </span>
  );
}

const isMenuKey = (event: { key: string; shiftKey: boolean }) => event.key === "ContextMenu" || (event.shiftKey && event.key === "F10");

// Context-click and keyboard commands use the same menu as the touch button.
function navContext(event: { currentTarget: HTMLElement; preventDefault: () => void }) {
  const button = event.currentTarget.closest(".interspan-nav-name, li")?.querySelector<HTMLButtonElement>(":scope > .interspan-nav-actions .interspan-menu-opener");
  if (!button) return;
  event.preventDefault();
  if (button.getAttribute("aria-expanded") !== "true") button.click();
}

function NavPage(props: { item: Extract<NavItem, { href: string }>; here: string | undefined; isHidden: boolean; isClosed?: boolean }) {
  const holdsHere = () => props.item.items !== undefined && props.here !== undefined && pagesOf([props.item]).includes(props.here);
  let row!: HTMLLIElement;
  const [editing, setEditing] = createSignal(false);
  const [error, setError] = createSignal("");
  const canRename = () => props.item.rename || props.item.onRename;
  const begin = () => {
    if (props.item.rename) setEditing(true);
    else props.item.onRename?.();
  };
  const close = (focus: boolean) => {
    setError("");
    setEditing(false);
    if (focus) requestAnimationFrame(() => {
      if (document.activeElement === document.body) row.querySelector<HTMLAnchorElement>(":scope > a")?.focus({ preventScroll: true });
    });
  };
  const actions = createMemo<MenuItem[]>(() => {
    const items = props.item.actions ?? [];
    return props.item.rename ? [{ name: say("Rename…"), onSelect: begin, keepNavOpen: true }, ...items] : items;
  });
  const icon = () => (
    <Show when={props.item.icon}>
      <span class="interspan-nav-icon" aria-hidden="true">{props.item.icon}</span>
    </Show>
  );
  const link = () => (
    <>
      <Anchor
        href={props.item.href}
        aria-current={props.item.href === props.here ? "page" : undefined}
        onContextMenu={actions().length ? navContext : undefined}
        onKeyDown={event => {
          if (actions().length && isMenuKey(event)) {
            navContext(event);
          } else if (event.key === "F2" && canRename()) {
            event.preventDefault();
            begin();
          }
        }}
        onDblClick={event => {
          if (!canRename() || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
          event.preventDefault();
          begin();
        }}
        data-icon={flag(!!props.item.icon)}
        data-method={props.item.method ? "" : undefined}
        data-badge={props.item.badge || props.item.trail ? "" : undefined}
        data-tag={props.item.tag ? "" : undefined}
        data-strong={flag(!!props.item.strong)}
        data-holds={holdsHere() && props.item.href !== props.here ? "" : undefined}
      >
        {icon()}
        <Show when={props.item.method || props.item.icon || props.item.tag || props.item.trail || props.item.badge || props.item.issue} fallback={props.item.name}>
          <span><BeforeTitle issue={props.item.issue} />{props.item.name}</span>
        </Show>
        <Show when={props.item.method}>{(method) => <Method method={method()} />}</Show>
        <AfterName tag={props.item.tag} />
        <Show when={props.item.badge || props.item.trail}>
          <span class="interspan-nav-badge">
            <Show when={props.item.trail}><span class="interspan-nav-count">{props.item.trail}</span></Show>
            <Show when={props.item.badge}>{(badge) => <Badge tone={badge().tone}>{badge().label}</Badge>}</Show>
          </span>
        </Show>
      </Anchor>
      <Show when={actions().length}>
        <NavActions name={props.item.name} items={actions()} />
      </Show>
    </>
  );
  return (
    <li ref={row} hidden={props.isHidden} data-actions={actions().length ? "" : undefined}>
      <Show when={editing() && props.item.rename} fallback={link()}>
        {(options) => (
          <>
            <span class="interspan-nav-rename">
              {icon()}
              <RenameInput value={props.item.name} options={options()} onClose={close} onError={setError} />
            </span>
            <Show when={error()}>
              <span role="alert" class="interspan-rename-error">{error()}</span>
            </Show>
          </>
        )}
      </Show>
      <Show when={(props.item.open || holdsHere()) && !!props.item.items?.length && props.item.items}>
        {(items) => (
          <div class="interspan-nav-sub" data-icon={flag(!!props.item.icon)}>
            <NavTree items={items()} here={props.here} isClosed={props.item.open && props.isClosed} />
          </div>
        )}
      </Show>
    </li>
  );
}

function NavFolder(props: { name: string; icon?: JSX.Element; badge?: { label: string; tone: BadgeTone }; items: NavItem[]; here: string | undefined; isHidden: boolean }) {
  const holdsHere = createMemo(() => props.here !== undefined && pagesOf(props.items).includes(props.here));
  const [isOpen, setIsOpen] = createSignal(untrack(holdsHere));
  // It opens when the page inside it is reached some other way, a search or a link. Closed by hand, it stays closed.
  createEffect(on(holdsHere, (holds) => holds && setIsOpen(true), { defer: true }));
  const id = createUniqueId();
  return (
    <li class="interspan-nav-folder" hidden={props.isHidden} data-open={flag(isOpen())} data-holds={flag(holdsHere())} data-icon={flag(!!props.icon)}>
      <button type="button" data-icon={flag(!!props.icon)} data-badge={props.badge ? "" : undefined} aria-expanded={isOpen()} aria-controls={id} onClick={() => setIsOpen(!isOpen())}>
        <Show when={props.icon}>
          <span class="interspan-nav-icon" aria-hidden="true">{props.icon}</span>
        </Show>
        <Show when={props.icon || props.badge} fallback={props.name}>
          <span>{props.name}</span>
        </Show>
        <Show when={props.badge}>{(badge) => <span class="interspan-nav-badge"><Badge tone={badge().tone}>{badge().label}</Badge></span>}</Show>
        <span class="interspan-nav-folder-arrow" aria-hidden="true" />
      </button>
      <div id={id} hidden={!isOpen()}>
        <NavTree items={props.items} here={props.here} />
      </div>
    </li>
  );
}

/**
 * The top of every page: the logo, what this site is, and what sits on the right.
 * The logo leads to brand.href and the name to this site's home.
 * Under the phone width the header is the logo and a menu; the links, search, mode switch and actions move into it;
 * with `nav`, the menu also holds the contents wherever they are not beside the page.
 * `search` and `actions` are drawn twice, in the row and in the menu: write them inline, so each place gets its own.
 */
export function Header(props: {
  /** The logo and the name at its start. */
  brand: Brand;
  /** Where the logo leads. */
  home: string;
  /** The product's name, beside the logo. */
  name?: string;
  /** Who makes the site, in words after its name, soft: "by Respan". Once on a page: not also in the footer. */
  maker?: Maker;
  /** The site's main places. */
  links?: HeaderLink[];
  /** Icon links after the site's places, such as GitHub. In the menu by name on a phone. */
  social?: SocialLink[];
  /** A Command, before the actions. */
  search?: JSX.Element;
  /** Buttons at the end: plain ones, a secondary and at most one primary. On a phone the first secondary stays beside the menu (the primary when there is no secondary) and the rest move into the menu; a primary beside a secondary is left out. */
  actions?: JSX.Element;
  /** A light and dark switch. */
  modeSwitch?: boolean;
  /** Contents for the menu, where the page does not show them beside it. */
  nav?: { groups: NavGroup[]; current: string };
  /** The apps one sign-in reaches, at the top of the menu. */
  apps?: AppSwitch;
  /** Rows that leave the work for a moment (Docs), in the menu before the account. */
  secondary?: SecondaryLink[];
  /** The workspace and project shown, beside the logo. */
  scope?: ProjectScope;
  /** The workspace in brief, in the menu before the account. */
  card?: SidebarCard;
  /** A new version of the app waits. */
  update?: PageUpdate;
  /** Who is signed in, at the foot of the menu, with what the account does. */
  account?: Account;
  /** What in the contents waits for this person, in words: "2 need attention". While the contents are in the menu, its
   * button wears an orange mark and reads the words out. */
  attention?: string;
  /** Where the menu's button stands in the row, and the side its menu comes in from, also under a finger drawn across the page. end is the default; an app whose places are at its start takes start. */
  menuSide?: "start" | "end";
  children?: JSX.Element;
}) {
  const id = createUniqueId();
  let button: HTMLButtonElement | undefined;
  let sheet: HTMLDivElement | undefined;
  let menuPlaces: HTMLElement | undefined;
  const menuAway = unreadAway(() => menuPlaces);
  let bar!: HTMLElement;
  const [open, setOpen] = createSignal(false);
  holdPage(open);
  // Read once per change: each read of a brand written inline makes its logo again.
  const brand = createMemo(() => props.brand);
  // The open menu has a logo of its own: an element stands in one place.
  const isAtStart = () => props.menuSide === "start";
  const menuBrand = createMemo(() => (isAtStart() ? props.brand : brand()));
  // Whether there is anything for a menu, read without building what is passed: an element is made only where it is shown.
  const hasMenu = () => Boolean(props.nav || props.links?.length || props.social?.length || "search" in props || "actions" in props || props.apps || props.secondary?.length || props.card || props.update || props.account);
  const menuLinks = () => [...(props.links ?? []), ...(props.social ?? []).map((s) => ({ name: s.name, href: s.href }))];
  const query = () => (props.nav ? UNDER_DESKTOP : UNDER_PHONE);

  const close = (returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) button?.focus();
  };

  // On tablets some links remain in the header above the open menu.
  const closeForLink = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (e.target instanceof Element && e.target.closest('a[href], [role="menuitem"]:not([data-keep-nav-open])')) close(false);
  };

  // The main action at the menu's foot leads somewhere else, unless it opens a list of its own.
  const closeForMain = (e: MouseEvent) => {
    if (e.target instanceof Element && e.target.closest("button:not([aria-haspopup])")) close(false);
  };

  // A header whose row does not fit the window takes its phone form at any width: the links, search and switches move into
  // the menu instead of running past the window's edge. The width the full row needs is kept from when it was shown, so
  // the header turns back only once that much room is there.
  onMount(() => {
    if (!hasMenu()) return;
    const el = bar;
    let needs = 0;
    // The row's own parts only: a hit area drawn past an icon is not room the row needs.
    const width = () => {
      const left = el.getBoundingClientRect().left / zoomAt(el) + (parseFloat(getComputedStyle(el).paddingLeft) || 0);
      const parts = Array.from(el.querySelectorAll(":scope > *, .interspan-header-end > *")).filter((part) => part.getClientRects().length);
      // A part set past the edge on purpose (the menu button's glyph on the margin) ends where its margin says.
      const zoom = zoomAt(el);
      return Math.max(0, ...parts.map((part) => part.getBoundingClientRect().right / zoom + (parseFloat(getComputedStyle(part).marginRight) || 0))) - left;
    };
    const room = () => {
      const style = getComputedStyle(el);
      return el.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
    };
    const fit = () => {
      if (!el.hasAttribute("data-crowded")) {
        needs = width();
        if (needs <= room() + 1) return;
      } else if (room() + 1 < needs) return;
      const crowded = !el.hasAttribute("data-crowded");
      el.toggleAttribute("data-crowded", crowded);
      sheet?.toggleAttribute("data-crowded", crowded);
      if (!crowded) fit();
    };
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(el);
    // The row's own width changes when its words do, such as once the fonts arrive.
    for (const part of Array.from(el.children)) resize.observe(part);
    onCleanup(() => resize.disconnect());
  });

  createEffect(
    on([open, query], ([isOpen, media]) => {
      if (!isOpen || !sheet) return;
      const menu = sheet;
      // Only a page's own header holds the page still; a header shown inside a page leaves it alone.
      const parent = menu.parentElement;
      const page = parent?.matches(".interspan-page") ? parent : null;
      // Everything but the header and the menu is out of reach while it is open, so focus stays in what is in view.
      const behind = page ? Array.from(page.children).filter((el) => !el.matches(".interspan-header, .interspan-menu")) : [];
      behind.forEach((el) => el.setAttribute("inert", ""));
      Array.from(menu.querySelectorAll<HTMLElement>("a[href], button:not(.interspan-nav-name .interspan-button), input")).find((el) => el.getClientRects().length && !el.closest(".interspan-menu-brand"))?.focus({ preventScroll: true });
      showCurrent(menu);
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]")) close(true);
      };
      const wide = matchMedia(media);
      const onWide = () => !wide.matches && close(false);
      addEventListener("keydown", onKey);
      wide.addEventListener("change", onWide);
      onCleanup(() => {
        behind.forEach((el) => el.removeAttribute("inert"));
        removeEventListener("keydown", onKey);
        wide.removeEventListener("change", onWide);
      });
    }),
  );

  // A menu at the start also follows a finger drawn across the page.
  let swipe: ReturnType<typeof swipeMenu> | undefined;
  onMount(() => {
    if (!isAtStart() || !sheet || !button) return;
    swipe = swipeMenu(sheet, button, setOpen);
    onCleanup(() => swipe?.stop());
  });
  createEffect(on(open, () => swipe?.settle()));

  const menuButton = () => (
    <Show when={hasMenu()}>
      <button
        ref={button}
        class="interspan-header-menu"
        type="button"
        aria-label={props.attention ? say("Menu, {attention}", { attention: props.attention }) : say("Menu")}
        aria-expanded={open()}
        aria-controls={id}
        onClick={() => (open() ? close(true) : setOpen(true))}
      >
        <Show when={props.attention}>
          <span class="interspan-header-attention" />
        </Show>
      </button>
    </Show>
  );
  return (
    <>
      <header ref={bar} onClick={closeForLink} class="interspan-header" data-menu={hasMenu() ? (props.nav ? "nav" : "phone") : undefined} data-menu-side={props.menuSide} data-open={flag(open())}>
        <Show when={isAtStart()}>{menuButton()}</Show>
        <HomeMark brand={brand()} home={props.home} name={props.name} maker={props.maker} scope={props.scope} />
        <div class="interspan-header-end">
          <Show when={props.links?.length}>
            <nav class="interspan-header-links" aria-label={say("Site")}>
              <Keyed each={props.links} by={(l) => l.name}>
                {(l) => (
                  <Anchor href={l().href} aria-current={l().current ? "page" : undefined}>
                    {l().name}
                  </Anchor>
                )}
              </Keyed>
            </nav>
          </Show>
          <Show when={"search" in props}>
            <div class="interspan-header-search">{props.search}</div>
          </Show>
          <Show when={props.social?.length}>
            <SocialList class="interspan-header-social" items={props.social ?? []} />
          </Show>
          <Show when={props.modeSwitch}>
            <div class="interspan-header-mode">
              <ModeSwitch />
            </div>
          </Show>
          {props.children}
          <Show when={props.update}>{(update) => <UpdateButton update={update()} place="header" />}</Show>
          <Show when={"actions" in props}>
            <div class="interspan-header-actions">{props.actions}</div>
          </Show>
          <Show when={!isAtStart()}>{menuButton()}</Show>
        </div>
      </header>
      <Show when={hasMenu()}>
        <div
          ref={sheet}
          id={id}
          class="interspan-menu"
          data-open={open() ? "" : undefined}
          data-for={props.nav ? "nav" : "phone"}
          data-side={props.menuSide}
          onClick={closeForLink}
        >
          <Show when={isAtStart()}>
            <div class="interspan-menu-brand"><HomeMark brand={menuBrand()} home={props.home} name={props.name} maker={props.maker} scope={props.scope} /></div>
          </Show>
          <Show when={props.apps}>{(apps) => <AppRows apps={apps()} />}</Show>
          <Show when={!isAtStart() && "search" in props}>
            <div class="interspan-menu-phone">{props.search}</div>
          </Show>
          <nav ref={menuPlaces} class="interspan-nav" aria-label={say("Menu")}>
            <UnreadAt where="above" list={() => menuPlaces} away={menuAway()} />
            <Show when={menuLinks().length}>
              <div class="interspan-menu-phone">
                <NavList items={menuLinks()} />
              </div>
            </Show>
            <Keyed each={props.nav?.groups} by={(g) => g.name}>
              {(g) => (
                <NavSection group={g()} here={props.nav ? hereIn(props.nav.groups, props.nav.current) : undefined} closeMenu={() => close(false)} />
              )}
            </Keyed>
            <UnreadAt where="below" list={() => menuPlaces} away={menuAway()} />
          </nav>
          <Show when={"actions" in props}>
            <div class="interspan-menu-phone interspan-menu-actions">{props.actions}</div>
          </Show>
          <Show when={props.secondary?.length}>
            <SecondaryRows items={props.secondary ?? []} current={props.nav?.current} closeMenu={() => close(true)} />
          </Show>
          <Show when={props.card}>{(card) => <CardRows card={card()} />}</Show>
      <Show when={props.update}>{(update) => <UpdateButton update={update()} place="row" />}</Show>
          <Show when={props.account}>
            {(account) => (
              <div class="interspan-menu-account">
                <Show when={!account().href}>
                  <Text as="div" size="label" tone="tertiary">
                    <Show when={account().avatar}>{(avatar) => <span class="interspan-nav-icon" aria-hidden="true"><Avatar name={account().name} {...avatar()} /></span>}</Show>
                    {account().name}
                    <AfterName tag={account().tag} />
                  </Text>
                </Show>
                <AccountRows account={account()} />
              </div>
            )}
          </Show>
          <Show when={props.modeSwitch}>
            <div class="interspan-menu-phone">
              <ModeSwitch />
            </div>
          </Show>
          <Show when={isAtStart() && ("actions" in props || "search" in props || props.account?.href)}>
            <div class="interspan-menu-foot">
              <Show when={"actions" in props}>
                <div class="interspan-menu-main" onClick={closeForMain}>{props.actions}</div>
              </Show>
              <Show when={"search" in props || props.account?.href}>
                <div class="interspan-menu-tools">
                  {props.search}
                  <Show when={props.account?.href}>
                    {(href) => <Anchor class="interspan-menu-self" href={href()} aria-label={props.account?.name}><Avatar name={props.account?.name ?? ""} {...props.account?.avatar} /></Anchor>}
                  </Show>
                </div>
              </Show>
            </div>
          </Show>
        </div>
      </Show>
    </>
  );
}

/** Contents of a site, in groups, with folders that open and close. The page you are on is in ink, and the folders holding
 * it start open. A page not in the contents marks the page it sits under. */
export function Nav(props: {
  /** The groups, in order. */
  groups: NavGroup[];
  /** The address of the page that is open. */
  current: string;
}) {
  const here = () => hereIn(props.groups, props.current);
  return (
    <nav class="interspan-nav" aria-label={say("Contents")}>
      <Keyed each={props.groups} by={(g) => g.name}>
        {(g) => (
          <NavSection group={g()} here={here()} />
        )}
      </Keyed>
    </nav>
  );
}

/** What a footer holds. */
export type FooterProps = {
  /** The words at its start. */
  note: JSX.Element;
  /** Links on the note's line, or on the closing line with groups. A link with onClick is a button that looks the same. */
  links?: FooterLink[];
  /** The logo above the note, at the header's logo height. */
  logo?: JSX.Element;
  /** Up to four groups of links, each in its own column. */
  groups?: LinkGroup[];
  /** The copyright line. For an action beside it, such as cookie settings, give a link with onClick. */
  legal?: JSX.Element;
  /** Links to the site's other places. */
  social?: SocialLink[];
  /** Who makes the site, at the end of a one-line foot: "by" and their logo, soft, ink under a pointer. */
  maker?: Brand;
};

/**
 * A Page's footer, and where it stands.
 * fixed: one line held at the window's foot while the page scrolls under it, for docs, changelogs and product screens. It
 * holds facts about where you are (version, license), so it takes no groups, logo or legal. On a phone it stands at the end.
 * end: after the page, and never above the window's foot on a short page. For marketing, where a footer can be a whole site map.
 * Either way the Page leaves out every footer link the header already has: a place is offered once.
 */
export type PageFooter =
  | { position: "fixed"; note: JSX.Element; links?: FooterLink[]; maker?: Brand }
  | ({ position: "end" } & FooterProps);

/**
 * The foot of a page. With only a note and links it is one line.
 * With groups it is a site's foot: the logo and the note in column 1, up to four groups of links across columns 2 to 4,
 * then a line with the legal note, the links and social links. On a phone the note stands over the groups.
 * A logo in the note sits at the note's capital height.
 */
export function Footer(props: FooterProps) {
  // Each is made once, where it is shown: asking whether there is one does not make a second.
  const logo = children(() => props.logo);
  const legal = children(() => props.legal);
  const Links = () => (
    <Show when={props.links?.length}>
      <ul class="interspan-footer-links">
        <Keyed each={props.links} by={(l) => l.name}>
          {(l) => (
            <li>
              <Show
                when={l().onClick}
                fallback={
                  <Link href={l().href ?? ""} variant="subtle">
                    {l().name}
                  </Link>
                }
              >
                {(onClick) => (
                  <button class="interspan-link" data-variant="subtle" type="button" onClick={() => onClick()()}>
                    {l().name}
                  </button>
                )}
              </Show>
            </li>
          )}
        </Keyed>
      </ul>
    </Show>
  );
  return (
    <Show
      when={props.groups || logo() || legal() || props.social}
      fallback={
        <footer class="interspan-footer">
          <Text size="label" tone="secondary">
            {props.note}
          </Text>
          <Links />
          <Show when={props.maker}>
            {(maker) => (
              <Text as="span" size="label" tone="secondary">
                <span class="interspan-footer-maker">
                  {say("by")}
                  <Anchor href={maker().href} aria-label={maker().label}>
                    {maker().logo}
                  </Anchor>
                </span>
              </Text>
            )}
          </Show>
        </footer>
      }
    >
      <footer class="interspan-footer" data-site="">
        <div class="interspan-footer-top">
          <div class="interspan-footer-brand">
            <Show when={logo()}>
              <div class="interspan-footer-logo">{logo()}</div>
            </Show>
            <Text size="label" tone="secondary">
              {props.note}
            </Text>
          </div>
          <Show when={props.groups?.length}>
            <div class="interspan-footer-groups" data-groups={Math.min(props.groups?.length ?? 0, 4)}>
              <Keyed each={props.groups?.slice(0, 4)} by={(g) => g.name}>
                {(g) => (
                  <div class="interspan-footer-group">
                    <Text as="div" size="label" tone="secondary">
                      {g().name}
                    </Text>
                    <ul>
                      <Keyed each={g().items} by={(i) => i.name}>
                        {(i) => (
                          <li>
                            <Anchor href={i().href}>{i().name}</Anchor>
                          </li>
                        )}
                      </Keyed>
                    </ul>
                  </div>
                )}
              </Keyed>
            </div>
          </Show>
        </div>
        <div class="interspan-footer-bottom">
          <div class="interspan-footer-legal">
            <Show when={legal()}>
              <Text size="label" tone="secondary">
                {legal()}
              </Text>
            </Show>
            <Links />
          </div>
          <Show when={props.social?.length}>
            <SocialList class="interspan-footer-social" items={props.social ?? []} />
          </Show>
        </div>
      </footer>
    </Show>
  );
}

/** What the page holds. document (the default): a read, docs or a marketing page, on the full rhythm: the text starts well
 * under the header, parts stand far apart and the page's title is set large. app: screens people work in (keys, settings,
 * usage): the work starts close under the header, parts stand closer, the page's title is set at title size, and whatever
 * the page holds is set one part under another, so no page picks its own gaps. screen: an app that is one screen on a
 * desktop (a timeline, a board, an editor): the page never scrolls and an AppFrame in it takes the window under the header.
 * No footer. door: one task alone (sign in, sign up, verify, early access), held in a Narrow in the middle of the window.
 * It is the way in from the site, so it keeps the site's scale: it is always fluid. */
export type PageLayout = "document" | "app" | "screen" | "door";

/** Where the site's places stand, and what the page may hold for it. A mode switch belongs to a site's header only: an app
 * (header side or both, or an app, screen or door layout) keeps the mode in its Settings, with ModeSetting, and follows the system
 * until the reader picks. */
type PageShape =
  | {
      /** top (the default): a header across the page. */
      header?: "top";
      /** What kind of page it is: a document, an app, one screen, or a door such as a sign in. */
      layout?: "document";
      /** A light and dark switch, a sun or a moon, at the end of the header. Most pages leave it out and follow the reader's setting. Not with `mode`. */
      modeSwitch?: boolean;
      apps?: never;
      sidebarSearch?: never;
      sidebar?: never;
      phoneHeader?: never;
      secondary?: never;
      card?: never;
      update?: never;
      scope?: never;
      account?: never;
    }
  | {
    header?: "top";
    /** What kind of page it is: a document, an app, one screen, or a door such as a sign in. */
    layout: Exclude<PageLayout, "document">;
    modeSwitch?: never;
    apps?: never;
    sidebarSearch?: never;
    sidebar?: never;
    phoneHeader?: never;
    secondary?: never;
    card?: never;
    update?: never;
    scope?: never;
    account?: never;
  }
  | {
      /** side: for an app, a sidebar at the window's start from the desktop width: the logo and the app switch, the search, the
       * actions, the places as rows, the contents' groups, and at its foot the secondary rows and the account. Under the
       * desktop width it is the header, with its menu. The brand is then drawn in both: write it inline, so each gets its own logo. */
      header: "side";
      /** What kind of page it is: a document, an app, one screen, or a door such as a sign in. */
      layout?: PageLayout;
      modeSwitch?: never;
      /** The apps one sign-in reaches (a console and a gateway): beside the logo, the app you are in by name, opening a menu
       * of the others, which open in place. At the top of the menu under the desktop width. */
      apps?: AppSwitch;
      /** Put the Command icon at the end of the brand line in a desktop sidebar. The default is a full search row. */
      sidebarSearch?: "row" | "brand";
      /** From the desktop width a handle stands at the sidebar's edge and closes it, then opens it again from the window's edge. Without it the sidebar is always open. */
      sidebar?: SidebarState;
      /** Where the header stands on a phone. bar (the default): over the page, with the logo. title: in the row of the page's
       * title, for an app: the menu's button stands before the title and holds there while the work scrolls. The open menu has
       * the logo at its head, and the main action and the search at its foot, where a thumb is, while the places scroll. From a tablet down the menu comes in from the start, by its
       * button or a finger drawn across the page, and goes back the same way. Each page then names itself with a Heading, straight in the Page or
       * as a workspace's toolbar. */
      phoneHeader?: "bar" | "title";
      /** Rows that leave the work for a moment (Docs, Support), at the sidebar's foot above the account. One off the site ends in ↗; one with `onSelect` is a button. */
      secondary?: SecondaryLink[];
      /** The workspace and project shown: one control over the search, or beside the logo in the header under the desktop
       * width. It opens the workspaces and the projects of each, with a search once there are many. Not with `apps` or a `name`. */
      scope?: ProjectScope;
      /** The workspace in brief above the account: its balance or spend, and the way to the other app. In the menu under the desktop width. */
      card?: SidebarCard;
      /** A new version of the app waits: one blue button with a pickaxe that breaks a block, over the account in the sidebar and the menu, and in the header under the desktop width. With phoneHeader title it stands at the end of the title's row, as the picture alone where the title needs the room. */
      update?: PageUpdate;
      /** Who is signed in and what the account does (Settings, Sign out), the last row of the sidebar, its menu opening above. */
      account?: Account;
    }
  | {
      /** both: the header across the window, with the brand, the links, the search, the icon links and the actions, and the app's sidebar
       * under it, on one ground, so the two frame the work. The bar keeps the logo and actions of a fluid page, as the site
       * has them, so they hold still between the two, and one column of an app ends under the last action. The logo starts where
       * the sidebar's rows do. */
      header: "both";
      /** What kind of page it is: a document, an app, one screen, or a door such as a sign in. */
      layout?: PageLayout;
      modeSwitch?: never;
      apps?: never;
      sidebarSearch?: never;
      sidebar?: never;
      phoneHeader?: never;
      secondary?: SecondaryLink[];
      card?: SidebarCard;
      update?: never;
      /** The workspace and project shown, beside the logo: one control, opening the workspaces and the projects of each. With it, `brand` is the mark alone. */
      scope?: ProjectScope;
      account?: Account;
    };

/**
 * A page: the header, then the page. With `nav`, its contents sit fixed beside the text in column 1 and the page takes columns 2 to 3;
 * on a narrower window the contents move into the header's menu. Without `nav` the page takes all four columns.
 * The page follows the reader's light or dark setting; `modeSwitch` adds a switch to a site's header. An app keeps the mode in
 * its Settings (ModeSetting) instead.
 */
export function Page(props: PageShape & {
  /** The logo and the name at its start. */
  brand: Brand;
  /** Where the logo leads. */
  home: string;
  /** The product's name, beside the logo. */
  name?: string;
  /** The site's contents, and the page that is open. */
  nav?: { groups: NavGroup[]; current: string };
  /** Who makes the site: their logo after the site's name, past a hairline. */
  maker?: Maker;
  /** Light or dark, whatever the reader's setting. */
  mode?: ModeName;
  /** The site's main places, on the right of the header. In the menu on a phone. */
  links?: HeaderLink[];
  /** Icon links in the header after the links, such as GitHub. In the menu by name on a phone. */
  social?: SocialLink[];
  /** A Command for the header, before the mode switch. In the menu on a phone. Write it inline: it is drawn in both places. */
  search?: JSX.Element;
  /** Buttons at the end of the header. On a phone the primary stays and the rest move into the menu. Write them inline: they are drawn in both places. */
  actions?: JSX.Element;
  /** The footer and where it stands: held at the window's foot (docs, product) or after the page (marketing). */
  footer?: PageFooter;
  /** A column beside the text that stays in view while the text scrolls, on a desktop. narrow: the page's own contents.
   * wide: half the page, for what a reader keeps beside the text, such as an endpoint's request and response. Under the
   * desktop width a wide rail follows the text and a narrow one steps out. */
  rail?: { width: "narrow" | "wide"; content: JSX.Element };
  /** For an app. window (the default): its work runs to the window's margin. column: every page is one column, 1008 wide, so
   * charts, tables, settings and the title's button end on one edge. A page of named sections is a column either way. */
  width?: "window" | "column";
  /** The reader's theme stands along the foot of the page, behind the work: for a page with little on it, such as an app's
   * home. In no theme there is nothing. */
  scene?: boolean;
  /** While what the page opens with is on its way: all of it is laid out but not shown, then fades in whole instead of part
   * by part. For the first load alone, and never for long: show the page as it is after a second. PageProgress stands outside it. */
  waiting?: boolean;
  /** For a marketing page: on a desktop every size grows with the window, as the lab does, so a wide screen reads at a
   * laptop's proportion. Leave it out for an app or docs, where a part is the same size on every screen. */
  fluid?: boolean;
  /** What in the contents waits for this person, in words: "2 need attention". Where the contents are in the menu (a phone,
   * a tablet), the menu's button wears an orange mark and reads the words out. */
  attention?: string;
  /** A SidePanel at the window's end, beside every page: an assistant. Closed, it stays alive. */
  panel?: JSX.Element;
  children: JSX.Element;
}) {
  // A fixed footer stays at the window's foot, and the side ends where it starts. The footer's height is read here, so the
  // side's room is the window less the header and the footer, whatever the footer holds.
  let page!: HTMLDivElement;
  const [back, setBack] = createSignal<{ name: string; href: string } | null>(null);
  const isFootFixed = () => props.footer?.position === "fixed";
  createEffect(() => {
    const foot = page.querySelector<HTMLElement>(":scope > .interspan-page-foot");
    if (!foot || !isFootFixed()) return;
    const keep = () => page.style.setProperty("--interspan-page-foot-height", `${foot.getBoundingClientRect().height / zoomAt(foot)}px`);
    keep();
    const observer = new ResizeObserver(keep);
    observer.observe(foot);
    // Marked on the root itself, so links scroll clear of the held header and footer (page.css) without asking the whole
    // document what it holds on every change.
    const html = document.documentElement;
    html.setAttribute("data-interspan-footer", "fixed");
    onCleanup(() => {
      observer.disconnect();
      html.removeAttribute("data-interspan-footer");
    });
  });
  createEffect(() => {
    if (props.layout !== "app") return;
    const stop = observeAppScroll(page, setBack);
    if (stop) onCleanup(stop);
  });
  onMount(() => onCleanup(watchKeyboard()));
  // The window's paper and margin belong to Interspan only while a Page is mounted (base.css).
  onMount(() => {
    const html = document.documentElement;
    html.setAttribute("data-interspan-page", props.layout ?? "document");
    onCleanup(() => html.removeAttribute("data-interspan-page"));
  });
  const isUnderBar = () => props.header === "both";
  const isSide = () => props.header === "side" || isUnderBar();
  // The footer is read once per change, so its note and logo are made once.
  const footer = createMemo(() =>
    props.footer
      ? withoutHeaderPlaces(props.footer, [props.brand.href, props.home, props.maker?.href, ...(props.links ?? []).map((l) => l.href), ...(props.social ?? []).map((l) => l.href)])
      : undefined,
  );
  return (
    <div
      ref={page}
      class="interspan interspan-page"
      data-header={isSide() ? "side" : undefined}
      data-bar={flag(isUnderBar())}
      data-phone-header={props.phoneHeader}
      data-sidebar-search={props.sidebarSearch} data-sidebar={props.sidebar && !props.sidebar.open ? "closed" : undefined}
      data-mode={props.mode}
      data-frame={flag(!!props.nav && !isSide())}
      data-rail={props.rail?.width}
      data-footer={props.footer?.position}
      data-layout={props.layout ?? "document"} data-width={props.width} data-waiting={flag(props.waiting)}
      data-interspan-fluid={flag(props.fluid || props.layout === "door")}
    >
      <Show when={isSide()}>
        <a class="interspan-page-skip" href="#main" onClick={skipToMain}>
          {say("Skip to content")}
        </a>
      </Show>
      <Show when={isSide() && !isUnderBar()}>
        <PageSidebar
          sidebarSearch={props.sidebarSearch}
          brand={props.brand}
          home={props.home}
          name={props.name}
          maker={props.maker}
          links={props.links}
          social={props.social}
          {...("search" in props ? { get search() { return props.search; } } : {})}
          {...("actions" in props ? { get actions() { return props.actions; } } : {})}
          nav={props.nav}
          apps={props.apps}
          secondary={props.secondary}
          card={props.card}
          update={props.update}
          scope={props.scope}
          account={props.account}
        />
      </Show>
      <Show when={props.sidebar}>{(sidebar) => <SidebarHandle sidebar={sidebar()} />}</Show>
      <Header
        brand={props.brand}
        home={props.home}
        name={props.name}
        maker={props.maker}
        links={props.links}
        social={props.social}
        {...("search" in props ? { get search() { return props.search; } } : {})}
        {...("actions" in props ? { get actions() { return props.actions; } } : {})}
        modeSwitch={!props.mode && props.modeSwitch === true}
        nav={props.nav}
        apps={props.apps}
        secondary={props.secondary}
        card={props.card}
        update={props.update}
        scope={props.scope}
        account={props.account}
        attention={props.attention}
        menuSide={props.phoneHeader === "title" ? "start" : undefined}
      >
        <Show when={props.layout === "app" && back()}>{(to) => <Anchor class="interspan-heading-back interspan-header-back" href={to().href} aria-label={to().name}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3 2 8l5 5M2 8h12" /></svg></Anchor>}</Show>
      </Header>
      <Show when={isUnderBar()}>
        <PageSidebar
          home={props.home}
          nav={props.nav}
          secondary={props.secondary}
          card={props.card}
          update={props.update}
          account={props.account}
        />
      </Show>
      {/* The side comes first, as it reads on screen, so Tab meets the menu before the document; the skip link jumps it. */}
      <div class="interspan-page-body" data-scene={flag(props.scene)}>
        <Show when={props.scene}><ThemeScene /></Show>
        <Show when={!isSide() && props.nav}>{(nav) => <PageSide groups={nav().groups} current={nav().current} />}</Show>
        <main id="main" class="interspan-page-main" data-wide={props.nav && !isSide() ? undefined : ""}>
          {props.children}
        </main>
        <Show when={props.rail}>{(rail) => <PageRail width={rail().width}>{rail().content}</PageRail>}</Show>
      </div>
      <Show when={footer()}>
        {(own) => (
          <div class="interspan-page-foot">
            <Footer {...own()} />
          </div>
        )}
      </Show>
      {props.panel}
    </div>
  );
}

/** An app's first stop for the keyboard: past the menu, to the page's own work. */
function skipToMain(event: { preventDefault: () => void }) {
  const main = document.getElementById("main");
  if (!main) return;
  event.preventDefault();
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
  main.scrollIntoView();
}

/** While the next page loads: a hairline across the window's top, so a press answers at once. Render it while a navigation is
 * pending, from anywhere on the page: it lies over everything and moves nothing. */
export function PageProgress() {
  return <span class="interspan-page-progress" role="status" aria-label={say("Loading page")} />;
}

/** A footer with every place the header already offers taken out: its links, social links, groups' links, and the maker
 * when the header names one. A group left with no links goes too. */
function withoutHeaderPlaces(footer: PageFooter, header: (string | undefined)[]): FooterProps {
  const taken = new Set(header.filter(Boolean));
  const keep = <T extends { href?: string }>(items: T[] | undefined) => items?.filter((i) => !i.href || !taken.has(i.href));
  const { position: _position, ...rest } = footer;
  const own: FooterProps = { ...rest, links: keep(rest.links), maker: rest.maker && taken.has(rest.maker.href) ? undefined : rest.maker };
  if (footer.position === "end") {
    own.social = keep(footer.social);
    const groups = footer.groups?.map((g) => ({ ...g, items: keep(g.items) ?? [] })).filter((g) => g.items.length);
    own.groups = groups?.length ? groups : undefined;
  }
  return own;
}

/** The side nav. Arriving on a page, it is where the last page left it, and the current page is in view. */
function PageSide(props: { groups: NavGroup[]; current: string }) {
  let side!: HTMLDivElement;
  scrollState(() => side);
  createEffect(
    on(
      () => props.current,
      () => {
        side.scrollTop = Number(readSaved()) || 0;
        const here = side.querySelector<HTMLElement>('[aria-current="page"]')?.getBoundingClientRect();
        const box = side.getBoundingClientRect();
        if (here && (here.top < box.top || here.bottom > box.bottom)) side.scrollTop += (here.top - box.top - (box.height - here.height) / 2) / zoomAt(side);
        const keep = () => save(String(side.scrollTop));
        side.addEventListener("scroll", keep, { passive: true });
        onCleanup(() => side.removeEventListener("scroll", keep));
      },
    ),
  );
  return (
    <div ref={side} class="interspan-page-side interspan-scroll" data-axis="y">
      <Nav groups={props.groups} current={props.current} />
    </div>
  );
}

/** The rail beside the text: it scrolls on its own when it is taller than the window. */
function PageRail(props: { width: "narrow" | "wide"; children: JSX.Element }) {
  let rail!: HTMLElement;
  scrollState(() => rail);
  return (
    <aside ref={rail} class="interspan-page-rail interspan-scroll" data-axis="y" data-width={props.width}>
      {props.children}
    </aside>
  );
}

const SIDE_KEY = "interspan-side";
// Storage can be off (private windows, strict settings); the nav then simply starts at the top.
const readSaved = () => {
  try {
    return sessionStorage.getItem(SIDE_KEY);
  } catch {
    return null;
  }
};
const save = (value: string) => {
  try {
    sessionStorage.setItem(SIDE_KEY, value);
  } catch {
    // Nothing to keep it in.
  }
};
