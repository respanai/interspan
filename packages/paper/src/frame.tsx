import type { ReactNode } from "react";
import { Link } from "./link";
import { Text } from "./text";
import { Wordmark } from "./wordmark";

export type NavGroup = { name: string; items: { name: string; href: string }[] };

/** The top bar: the wordmark, what this site is, and what sits on the right. */
export function Bar(props: { home: string; name?: string; children?: ReactNode }) {
  return (
    <header className="paper-bar">
      <a className="paper-bar-home" href={props.home} aria-label={props.name ? `Respan ${props.name}` : "Respan"}>
        <Wordmark />
        {props.name ? (
          <Text as="span" size="body" tone="gray">
            {props.name}
          </Text>
        ) : null}
      </a>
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
            <Text as="div" size="body" tone="mute">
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

/**
 * A document page: the bar, contents fixed beside the text in column 1, the document on columns 2 to 3.
 * On a narrow window the contents follow the document and the bar links to them.
 */
export function Frame(props: { home: string; name?: string; groups: NavGroup[]; current: string; children: ReactNode }) {
  return (
    <div className="paper paper-frame">
      <Bar home={props.home} name={props.name}>
        <div className="paper-bar-menu">
          <Link href="#contents" kind="quiet">
            Contents
          </Link>
        </div>
      </Bar>
      <div className="paper-frame-body">
        <main className="paper-frame-main">{props.children}</main>
        <div className="paper-frame-side" id="contents">
          <Nav groups={props.groups} current={props.current} />
        </div>
      </div>
    </div>
  );
}
