import { notFound } from "next/navigation";
import { BLOCKS } from "@/blocks";
import { HoldMissingParts } from "@/components/stage";

export const metadata = { robots: { index: false, follow: false } };

export function generateStaticParams() {
  return BLOCKS.map((b) => ({ slug: b.slug }));
}

/** One block alone, as the page it would be: what the frames on the docs show. */
export default async function View(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const block = BLOCKS.find((b) => b.slug === slug);
  if (!block) notFound();
  return (
    <>
      <HoldMissingParts />
      <block.Screen />
    </>
  );
}
