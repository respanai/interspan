import type { MetadataRoute } from "next";
import { SITE } from "@/components/meta";
import { GROUPS } from "@/components/nav";

export const dynamic = "force-static";

/** Every page: home, the components index, then the docs and skill pages in nav order. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/pages/components/", "/blocks/", ...GROUPS.flatMap((g) => g.items.map((i) => i.href))];
  return [...new Set(paths)].map((path) => ({ url: `${SITE}${path}` }));
}
