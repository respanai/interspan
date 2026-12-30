import { notFound } from "next/navigation";
import { BLOCKS, CATEGORIES } from "@/blocks";
import { Site } from "@/components/doc";
import { BlockIndex, BlockPage } from "@/components/blocks";
import { pageMetadata } from "@/components/meta";

// One segment serves two kinds of page: a category of the index (/blocks/app/) and a block of its own (/blocks/dashboard/).
// Their slugs never meet, so each address is one or the other.
const categoryOf = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
const blockOf = (slug: string) => BLOCKS.find((b) => b.slug === slug);

export function generateStaticParams() {
  return [...CATEGORIES, ...BLOCKS].map((x) => ({ slug: x.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const category = categoryOf(slug);
  const block = blockOf(slug);
  const path = `/blocks/${slug}/`;
  if (category) return pageMetadata({ title: `${category.name} blocks - Interspan`, description: `${category.name} screens made only of Interspan components.`, path });
  if (block) return pageMetadata({ title: `${block.name} block - Interspan`, description: block.description, path });
  return {};
}

export default async function BlockShelfOrPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const category = categoryOf(slug);
  const block = blockOf(slug);
  if (!category && !block) notFound();
  return (
    <Site path={`/blocks/${slug}/`} nav={false}>
      {category ? <BlockIndex shelf={category.slug} /> : block ? <BlockPage block={block} /> : null}
    </Site>
  );
}
