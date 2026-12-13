import type { MetadataRoute } from "next";
import { SITE } from "@/components/meta";
import { GROUPS } from "@/components/nav";
import { BLOCKS, CATEGORIES } from "@/blocks";

export const dynamic = "force-static";

/** Every page: home, the components index, the blocks, then the docs and skill pages in nav order. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/pages/components/", "/blocks/", "/create/", ...[...CATEGORIES, ...BLOCKS].map((x) => `/blocks/${x.slug}/`), ...GROUPS.flatMap((g) => g.items.map((i) => i.href))];
  return [...new Set(paths)].map((path) => ({ url: `${SITE}${path}` }));
}
