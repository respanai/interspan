"use client";
import { passThrough, type PassThroughProps } from "./flag";
import { createContext, createElement, useContext, type AnchorHTMLAttributes, type ComponentType, type ReactNode, type Ref } from "react";
import { opening, type LinkOpening } from "./link-opening";

export type LinkVariant = "inline" | "tag" | "standalone" | "subtle";
/** The tones of a Badge, without its blue, which a tag has by itself. */
export type LinkTone = "neutral" | "success" | "warning" | "error";

/** What every component hands its link: an href and the attributes of an <a>. `prefetch` is for the provider's link
 * (Next.js Link takes it); a plain <a> never gets it. */
export type AnchorProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  ref?: Ref<HTMLAnchorElement>;
  /** Passed to the router's link: false waits for a press. */
  prefetch?: boolean;
};

const LinkComponent = createContext<ComponentType<AnchorProps> | null>(null);

/**
 * The link every component renders, for a router's own: Next.js Link, for one.
 * Without it every link is a plain <a>. Links that leave the site, and links to a place on the same page, always are.
 */
export function LinkProvider(props: {
  /** What every component draws in place of the plain element. */
  component: ComponentType<AnchorProps>;
  children: ReactNode;
}) {
  return <LinkComponent.Provider value={props.component}>{props.children}</LinkComponent.Provider>;
}

const isExternal = (href: string) => /^(https?:)?\/\//.test(href) || /^(mailto|tel):/.test(href);

/** An <a>, or the provider's link for a page on this site. Every component that renders an href renders it through this. */
export function Anchor(props: AnchorProps) {
  const Provided = useContext(LinkComponent);
  if (!Provided || isExternal(props.href) || props.href.startsWith("#") || props.download !== undefined) {
    const { prefetch: _prefetch, ...plain } = props;
    return <a {...plain} />;
  }
  // The provider's component is one per app, not made here, so it keeps its state across renders.
  return createElement(Provided, props);
}

const TagWords = (props: { icon?: ReactNode; children: ReactNode }) => (
  <>
    {props.icon ? <span className="interspan-link-icon" aria-hidden="true">{props.icon}</span> : null}
    <span className="interspan-link-words">{props.children}</span>
  </>
);

/**
 * inline: inside a sentence, on a hairline underline.
 * tag: inside a sentence, the name of one thing on a soft blue fill, such as a chat or a file. One line, cut when it is long.
 * standalone: on its own line, the action of a section. It always ends in an arrow, which the page never types.
 * subtle: on its own line, soft, for navigation. It ends in an arrow when it leaves the site.
 */
export function Link(props: {
  href: string;
  /** How it looks. See the note over the component. */
  variant: LinkVariant;
  /** Before the name in a tag: a mark or a small Avatar. Not read out. */
  icon?: ReactNode;
  /** How what a tag names stands, such as a pull request that is merged. Left out, the tag is blue. Say it in the words too. */
  tone?: LinkTone;
  children: ReactNode;
} & LinkOpening & PassThroughProps) {
  const external = /^https?:\/\//.test(props.href);
  return (
    <Anchor {...passThrough(props)} {...opening(props)} className="interspan-link" data-variant={props.variant} data-tone={props.variant === "tag" ? props.tone : undefined} href={props.href}>
      {props.variant === "tag" ? <TagWords icon={props.icon}>{props.children}</TagWords> : props.children}
      {props.variant === "standalone" || (external && props.variant === "subtle") ? <span aria-hidden="true"> ↗</span> : null}
    </Anchor>
  );
}

/** Someone or a group named in a sentence, in the look of a link that is a tag. It leads nowhere by itself: what stands around it opens more about them. */
export function Mention(props: {
  /** It names the reader, alone or in a group: filled, so it is found among the others. */
  you?: boolean;
  children: ReactNode;
}) {
  return (
    <span className="interspan-mention" data-you={props.you ? "" : undefined}>
      <TagWords>{props.children}</TagWords>
    </span>
  );
}
