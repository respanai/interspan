import { posix } from "node:path";
import { evaluate } from "@mdx-js/mdx";
import { DocsPage, docsComponents } from "interspan/docs";
import { highlight } from "interspan/highlight";
import { notFound } from "next/navigation";
import * as runtime from "react/jsx-runtime";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { hrefOf, pageAt, pages } from "@/lib/docs";

type Props = { params: Promise<{ slug?: string[] }> };

export const generateStaticParams = () => pages.map((page) => ({ slug: page.href.split("/").slice(2) }));

const addressOf = async (props: Props) => ["/docs", ...((await props.params).slug ?? [])].join("/");

export async function generateMetadata(props: Props) {
  return { title: pageAt(await addressOf(props))?.title };
}

export default async function Page(props: Props) {
  const page = pageAt(await addressOf(props));
  if (!page) notFound();
  const { default: Content } = await evaluate(page.source, { ...runtime, remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] });
  // A link to another file, such as ../install.md, becomes that page's address.
  const href = (to: string) => (/^[^:]+\.mdx?(#|$)/.test(to) ? hrefOf(posix.join(posix.dirname(page.file), to)) : to);
  return (
    <DocsPage
      title={page.title}
      content={Content({ components: docsComponents({ href, highlight }) })}
      previous={page.previous}
      next={page.next}
    />
  );
}
