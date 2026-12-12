import type { Metadata } from "next";
import { repo, site } from "interspan/pages/registry";
import { COMPONENTS, FOUNDATIONS, hrefOf, labelOf } from "./nav";

/** The site's one address. Canonicals, the sitemap and share tags all start here. */
export const SITE = site;
export const NAME = "Interspan";
export const REPO = `https://github.com/${repo}`;
const IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "Interspan, a design system for pages that last." };

/** A page's title, description, canonical address and share tags. */
export function pageMetadata(props: { title: string; description: string; path: string }): Metadata {
  return {
    title: { absolute: props.title },
    description: props.description,
    alternates: { canonical: props.path },
    openGraph: {
      type: "website",
      siteName: NAME,
      locale: "en_US",
      url: props.path,
      title: props.title,
      description: props.description,
      images: [IMAGE],
    },
    twitter: { card: "summary_large_image", title: props.title, description: props.description, images: [IMAGE.url] },
  };
}

const end = (lead: string) => (/[.?]$/.test(lead) ? lead : `${lead}.`);

/** A docs page's metadata from its name and lead, so the lead is written once. Components and foundations get their own title shapes. */
export function docMetadata(name: string, lead: string, path: string, description?: string): Metadata {
  const component = COMPONENTS.find((c) => hrefOf(c) === path);
  if (component) {
    return pageMetadata({
      title: `${labelOf(component)}: React component · ${NAME}`,
      description: `${end(lead)} Interspan React component with props, source and shadcn install.`,
      path,
    });
  }
  if (FOUNDATIONS.some((f) => hrefOf(f) === path)) {
    return pageMetadata({
      title: `${name} tokens · ${NAME}`,
      description: `${end(lead)} Every value as a CSS variable.`,
      path,
    });
  }
  return pageMetadata({ title: `${name} · ${NAME}`, description: description ?? lead, path });
}

/** Structured data for search engines, as the text of a script tag. */
export const ldJson = (data: object) =>
  JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
