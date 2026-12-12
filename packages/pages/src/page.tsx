import type { ReactNode } from "react";
import { Link } from "./link";
import type { ModeName } from "./tokens";
import { Text } from "./text";
import { ModeSwitch } from "./mode-switch";

export type NavGroup = { name: string; items: { name: string; href: string }[] };

/** The logo and where it leads: usually the owner's main site. The logo sits at the header's logo height and on the name's baseline. */
export type Brand = { logo: ReactNode; href: string; label: string };

/**
 * The top of every page: the logo, what this site is, and what sits on the right.
 * The logo leads to brand.href and the name to this site's home.
 */
export function Header(props: { brand: Brand; home: string; name?: string; children?: ReactNode }) {
  return (
    <header className="interspan-header">
      <div className="interspan-header-home">
        <a href={props.brand.href} aria-label={props.brand.label}>
          {props.brand.logo}
        </a>
        {props.name ? (
          <a href={props.home}>
            <Text as="span" size="body">
              {props.name}
            </Text>
          </a>
        ) : null}
      </div>
      {props.children}
    </header>
  );
}

/** Contents of a site, in groups. The page you are on is in ink. */
export function Nav(props: { groups: NavGroup[]; current: string }) {
  return (
    <nav className="interspan-nav" aria-label="Contents">
      {props.groups.map((g) => (
        <div key={g.name}>
          <div className="interspan-nav-name">
            <Text as="div" size="label" tone="soft">
              {g.name}
            </Text>
          </div>
          <ul>
            {g.items.map((i) => (
              <li key={i.href}>
                <a href={i.href} aria-current={i.href === props.current ? "page" : undefined}>
                  {i.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** The foot of a page, on one line: a closing note, then a few links. A logo in the note sits at the note's capital height. */
export function Footer(props: { note: ReactNode; links: { name: string; href: string }[] }) {
  return (
    <footer className="interspan-footer">
      <Text size="label" tone="soft">
        {props.note}
      </Text>
      <ul className="interspan-footer-links">
        {props.links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} variant="subtle">
              {l.name}
            </Link>
          </li>
        ))}
      </ul>
    </footer>
  );
}

/**
 * A page: the header, then the page. With `nav`, its contents sit fixed beside the text in column 1 and the page takes columns 2 to 3;
 * on a narrow window the contents follow the page and the header links to them. Without `nav` the page takes all four columns.
 * Without a fixed mode the header carries a light and dark switch.
 */
export function Page(props: {
  brand: Brand;
  home: string;
  name?: string;
  nav?: { groups: NavGroup[]; current: string };
  mode?: ModeName;
  /** The site's main places, on the right of the header. Hidden on a phone, where the contents carry them. */
  links?: { name: string; href: string; current?: boolean }[];
  /** A Command for the header, before the mode switch. */
  search?: ReactNode;
  /** A Footer, under the page. */
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="interspan interspan-page" data-mode={props.mode}>
      <Header brand={props.brand} home={props.home} name={props.name}>
        <div className="interspan-header-end">
          {props.nav ? (
            <div className="interspan-header-contents">
              <Link href="#contents" variant="subtle">
                Contents
              </Link>
            </div>
          ) : null}
          {props.links ? (
            <nav className="interspan-header-links" aria-label="Site">
              {props.links.map((l) => (
                <a key={l.href} href={l.href} aria-current={l.current ? "page" : undefined}>
                  {l.name}
                </a>
              ))}
            </nav>
          ) : null}
          {props.search}
          {props.mode ? null : <ModeSwitch />}
        </div>
      </Header>
      <div className="interspan-page-body">
        <main className="interspan-page-main" data-wide={props.nav ? undefined : ""}>
          {props.children}
        </main>
        {props.nav ? (
          <div className="interspan-page-side" id="contents">
            <Nav groups={props.nav.groups} current={props.nav.current} />
          </div>
        ) : null}
      </div>
      {props.footer}
    </div>
  );
}
