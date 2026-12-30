"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { Command, LinkProvider, Page, type AnchorProps, type NavItem } from "../index";
import type { DocsNode, ShellData } from "./nav";
import { say } from "../words";

type PageProps = ComponentProps<typeof Page>;

/** The side menu's pages and folders, as Interspan's contents take them. */
const items = (nodes: DocsNode[]): NavItem[] =>
  nodes.map((node) =>
    node.children
      ? { name: node.name, items: items(node.children) }
      : { name: node.name, href: node.href, method: node.method },
  );

/** A set's pages under its name, then each folder as a group of its own. */
function groupsOf(name: string, all: NavItem[]) {
  const loose = all.filter((item) => !item.items);
  const folders = all.flatMap((item) => (item.items ? [{ name: item.name, items: item.items }] : []));
  return [...(loose.length ? [{ name, items: loose }] : []), ...folders];
}

/** Next's own link, so moving between docs pages stays client-side. Pages load on a click. */
function DocsAnchor(props: AnchorProps) {
  return <NextLink {...props} prefetch={false} />;
}

/**
 * A link that leaves the site opens in a new tab. Interspan's Link does that by itself; its buttons, menu rows and
 * contents do not, so a plain click on one of those is opened here. Any other click is left alone.
 */
function openOutside(event: MouseEvent<HTMLElement>) {
  const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
  if (!link || link.target || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return;
  if (!/^https?:$/.test(link.protocol) || link.origin === window.location.origin) return;
  event.preventDefault();
  window.open(link.href, "_blank", "noopener,noreferrer");
}

/**
 * A docs site as an Interspan Page: the brand leads home, the docs sets are tabs under the bar with search in its
 * middle, the open set's pages stand beside the text in folders, and under the desktop width they move into the
 * header's menu. A set split into sections shows one section at a time, under a way back.
 */
export function DocsShell(props: {
  brand: PageProps["brand"];
  /** The word beside the brand: "Docs". */
  name: string;
  sets: { key: string; name: string; href: string }[];
  data: ShellData;
  /** A link drawn as a quiet button at the top of a set's menu, such as a live demo. Not on a section's menu. */
  lead?: Record<string, { name: string; href: string }>;
  /** The bar's end, as buttons: the last stays in the bar on a phone, the others go to its menu. */
  actions?: ReactNode;
  footer?: PageProps["footer"];
  children: ReactNode;
}) {
  const { data } = props;
  const pathname = usePathname() ?? "";
  const router = useRouter();
  // A link in the text of a page is rendered on the server, where Interspan's LinkProvider does not reach, so it is a plain <a>.
  // A plain click on one that leads to another docs page moves there without loading the document again, as the menu's links do.
  function stayInDocs(event: MouseEvent<HTMLElement>) {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (
      !link ||
      event.defaultPrevented ||
      link.target ||
      link.download ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    if (link.origin !== window.location.origin || link.pathname === pathname || !(link.pathname in data.menuOf)) return;
    event.preventDefault();
    router.push(link.pathname + link.search + link.hash);
  }
  const menu = data.menuOf[pathname] ?? props.sets[0]!.key;
  const set = props.sets.find((each) => each.key === menu.split(":")[0]) ?? props.sets[0]!;
  const tree = data.trees[menu] ?? data.trees[set.key]!;
  const lead = tree.back ? undefined : props.lead?.[set.key];
  // A section's menu lists only its own pages, so it opens with the way back to the list of sections.
  const first: NavItem[] = tree.back ? [{ name: `← ${tree.back.name}`, href: tree.back.href }] : lead ? [lead] : [];
  const pages = items(tree.nodes).filter((item) => !lead || item.href !== lead.href);
  return (
    <LinkProvider component={DocsAnchor}>
      <div
        className="interspan-docs"
        data-back={tree.back ? "" : undefined}
        data-lead={lead ? "" : undefined}
        data-tabs={props.sets.length > 1 ? "" : undefined}
        onClickCapture={openOutside}
        onClick={stayInDocs}
      >
        <Page
          brand={props.brand}
          home={props.sets[0]!.href}
          name={props.name}
          // One set needs no tabs: the bar stands alone.
          links={
            props.sets.length > 1
              ? props.sets.map((each) => ({ name: each.name, href: each.href, current: each.key === set.key }))
              : undefined
          }
          // One group, the open set or the open section; or the set's folders as groups, after its own pages.
          nav={{
            groups: tree.groups
              ? groupsOf(set.name, [...first, ...pages])
              : [{ name: tree.name ?? set.name, items: [...first, ...pages] }],
            current: pathname,
          }}
          modeSwitch
          search={<Command items={data.search} placeholder={say("Search docs")} />}
          actions={props.actions ? <div className="interspan-docs-bar-end">{props.actions}</div> : undefined}
          footer={props.footer}
        >
          {props.children}
        </Page>
      </div>
    </LinkProvider>
  );
}
