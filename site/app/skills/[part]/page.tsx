import { notFound } from "next/navigation";
import { Doc } from "@/components/doc";
import { Rules } from "@/components/rule";
import { parts } from "@/craft/rules";

export const dynamicParams = false;
export const generateStaticParams = () => parts.map((p) => ({ part: p.name.toLowerCase() }));

const find = (slug: string) => parts.find((p) => p.name.toLowerCase() === slug);

export async function generateMetadata(props: { params: Promise<{ part: string }> }) {
  return { title: find((await props.params).part)?.name };
}

export default async function Page(props: { params: Promise<{ part: string }> }) {
  const part = find((await props.params).part);
  if (!part) notFound();
  return (
    <Doc path={`/skills/${part.name.toLowerCase()}/`} name={part.name} lead={part.lead}>
      <Rules part={part.name} rules={part.rules} />
    </Doc>
  );
}
