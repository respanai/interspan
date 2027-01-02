import { createContext, Show, splitProps, useContext, type Component, type JSX } from "solid-js";
import { Dynamic } from "solid-js/web";
import { passThrough, type PassThroughProps } from "./flag";
import { opening, safeHref, type LinkOpening } from "./link-opening";

export type LinkVariant = "inline" | "tag" | "standalone" | "subtle";
/** The tones of a Badge, without its blue, which a tag has by itself. */
export type LinkTone = "neutral" | "success" | "warning" | "error";

/** What every component hands its link: an href and the attributes of an <a>. `prefetch` is for the provider's link
 * (a router's link may take it); a plain <a> never gets it. */
export type AnchorProps = JSX.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  /** Passed to the router's link: false waits for a press. */
  prefetch?: boolean;
};

const LinkComponent = createContext<Component<AnchorProps> | null>(null);

/**
 * The link every component renders, for a router's own: Solid Router's A, for one.
 * Without it every link is a plain <a>. Links that leave the site, and links to a place on the same page, always are.
 */
export function LinkProvider(props: {
  /** What every component draws in place of the plain element. */
  component: Component<AnchorProps>;
  children: JSX.Element;
}) {
  return <LinkComponent.Provider value={props.component}>{props.children}</LinkComponent.Provider>;
}

const isExternal = (href: string) => /^(https?:)?\/\//.test(href) || /^(mailto|tel):/.test(href);

/** An <a>, or the provider's link for a page on this site. Every component that renders an href renders it through this. */
export function Anchor(props: AnchorProps) {
  const Provided = useContext(LinkComponent);
  const href = () => safeHref(props.href);
  const isPlain = () => !Provided || href() === undefined || isExternal(props.href) || props.href.startsWith("#") || props.download !== undefined;
  const [, plain] = splitProps(props, ["prefetch", "href"]);
  return <Dynamic component={isPlain() || !Provided ? "a" : Provided} {...plain} prefetch={isPlain() ? undefined : props.prefetch} href={href()} />;
}

const TagWords = (props: { icon?: JSX.Element; children: JSX.Element }) => (
  <>
    <Show when={props.icon}>{(icon) => <span class="interspan-link-icon" aria-hidden="true">{icon()}</span>}</Show>
    <span class="interspan-link-words">{props.children}</span>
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
  icon?: JSX.Element;
  /** How what a tag names stands, such as a pull request that is merged. Left out, the tag is blue. Say it in the words too. */
  tone?: LinkTone;
  children: JSX.Element;
} & LinkOpening & PassThroughProps) {
  const [own] = splitProps(props, ["href", "variant", "icon", "tone", "children"]);
  const external = () => /^https?:\/\//.test(own.href);
  return (
    <Anchor
      {...passThrough(props)}
      class="interspan-link"
      data-variant={own.variant}
      data-tone={own.variant === "tag" ? own.tone : undefined}
      {...opening({ href: own.href, download: props.download, prefetch: props.prefetch, newTab: props.newTab })}
      href={own.href}
    >
      <Show when={own.variant === "tag"} fallback={own.children}><TagWords icon={own.icon}>{own.children}</TagWords></Show>
      {own.variant === "standalone" || (external() && own.variant === "subtle") ? <span aria-hidden="true"> ↗</span> : null}
    </Anchor>
  );
}

/** Someone or a group named in a sentence, in the look of a link that is a tag. It leads nowhere by itself: what stands around it opens more about them. */
export function Mention(props: {
  /** It names the reader, alone or in a group: filled, so it is found among the others. */
  you?: boolean;
  children: JSX.Element;
}) {
  return (
    <span class="interspan-mention" data-you={props.you ? "" : undefined}>
      <TagWords>{props.children}</TagWords>
    </span>
  );
}
