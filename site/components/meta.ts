import type { Metadata } from "next";
import { repo, site } from "interspan/pages/registry";
import { CHARTS, COMPONENTS, FOUNDATIONS, hrefOf } from "./nav";

/** The site's one address. Canonicals, the sitemap and share tags all start here. */
export const SITE = site;
export const NAME = "Interspan";
export const REPO = `https://github.com/${repo}`;
/** The picture a shared link shows: the page's name and line. scripts/build-og.ts draws it. */
const imageOf = (path: string, title: string) => ({ url: path === "/" ? "/og.png" : `/og${path.replace(/\/$/, "")}.png`, width: 1200, height: 630, alt: title });

/** A page as Markdown, for coding agents and Copy page: /pages/button.md. scripts/build-markdown.ts writes it. */
export const markdownOf = (path: string) => (path === "/" ? "/index.md" : `${path.replace(/\/$/, "")}.md`);

/** A page's title, description, canonical address and share tags. */
export function pageMetadata(props: { title: string; description: string; path: string; /** The page has a Markdown twin. */ markdown?: boolean }): Metadata {
  const image = imageOf(props.path, props.title);
  return {
    title: { absolute: props.title },
    description: props.description,
    alternates: { canonical: props.path, types: props.markdown ? { "text/markdown": markdownOf(props.path) } : undefined },
    openGraph: {
      type: "website",
      siteName: NAME,
      locale: "en_US",
      url: props.path,
      title: props.title,
      description: props.description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: props.title, description: props.description, images: [image.url] },
  };
}

const end = (lead: string) => (/[.?]$/.test(lead) ? lead : `${lead}.`);

/** A docs page's metadata from its name and lead, so the lead is written once. Components and foundations get their own title shapes. */
export function docMetadata(name: string, lead: string, path: string, description?: string): Metadata {
  const component = [...COMPONENTS, ...CHARTS].find((c) => hrefOf(c) === path);
  if (component) {
    return pageMetadata({
      title: `${component} for React and SolidJS - ${NAME}`,
      description: `${end(lead)} For React and SolidJS, with live examples, props and source.`,
      path,
      markdown: true,
    });
  }
  if (FOUNDATIONS.some((f) => hrefOf(f) === path)) {
    return pageMetadata({
      title: `${name} tokens - ${NAME}`,
      description: `${end(lead)} Every value as a CSS variable.`,
      path,
      markdown: true,
    });
  }
  return pageMetadata({ title: `${name} - ${NAME}`, description: description ?? lead, path, markdown: true });
}

/** Structured data for search engines, as the text of a script tag. */
export const ldJson = (data: object) =>
  JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
