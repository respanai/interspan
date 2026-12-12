import type { ReactNode } from "react";
import { Link } from "./link";
import type { ThemeName } from "./tokens";
import { Text } from "./text";
import { ThemeSwitch } from "./theme-switch";

export type NavGroup = { name: string; items: { name: string; href: string }[] };

/** The logo and where it leads: usually the owner's main site. The logo sits at the header's logo height and on the name's baseline. */
export type Brand = { logo: ReactNode; href: string; label: string };

/**
 * The top of every page: the logo, what this site is, and what sits on the right.
 * The logo leads to brand.href and the name to this site's home.
 */
export function Header(props: { brand: Brand; home: string; name?: string; children?: ReactNode }) {
  return (
    <header className="paper-header">
      <div className="paper-header-home">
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
    <nav className="paper-nav" aria-label="Contents">
      {props.groups.map((g) => (
        <div key={g.name}>
          <div className="paper-nav-name">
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

/** The foot of a page: the logo, link groups and one closing line. */
export function Footer(props: { brand: Brand; groups: NavGroup[]; note: string }) {
  return (
    <footer className="paper-footer">
      <div className="paper-footer-logo">{props.brand.logo}</div>
      <div className="paper-footer-groups">
        {props.groups.map((g) => (
          <div key={g.name}>
            <Text as="div" size="label" tone="soft">
              {g.name}
            </Text>
            <ul>
              {g.items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} variant="subtle">
                    {i.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="paper-footer-note">
        <Text size="label" tone="soft">
          {props.note}
        </Text>
      </div>
    </footer>
  );
}

/**
 * A document page: the header, contents fixed beside the text in column 1, the document on columns 2 to 3.
 * On a narrow window the contents follow the document and the header links to them.
 * Without a fixed theme the header carries a light and dark switch.
 */
export function Page(props: { brand: Brand; home: string; name?: string; groups: NavGroup[]; current: string; theme?: ThemeName; children: ReactNode }) {
  return (
    <div className="paper paper-page" data-theme={props.theme}>
      <Header brand={props.brand} home={props.home} name={props.name}>
        <div className="paper-header-end">
          <div className="paper-header-contents">
            <Link href="#contents" variant="subtle">
              Contents
            </Link>
          </div>
          {props.theme ? null : <ThemeSwitch />}
        </div>
      </Header>
      <div className="paper-page-body">
        <main className="paper-page-main">{props.children}</main>
        <div className="paper-page-side" id="contents">
          <Nav groups={props.groups} current={props.current} />
        </div>
      </div>
    </div>
  );
}
