import { notFound } from "next/navigation";
import { Doc } from "@/components/doc";
import { pageMetadata } from "@/components/meta";
import { Rules } from "@/components/rule";
import { parts } from "@/craft/rules";
import { ruleSetName } from "@/components/nav";

export const dynamicParams = false;
export const generateStaticParams = () => parts.map((p) => ({ part: p.name.toLowerCase() }));

const find = (slug: string) => parts.find((p) => p.name.toLowerCase() === slug);

export async function generateMetadata(props: { params: Promise<{ part: string }> }) {
  const part = find((await props.params).part);
  if (!part) return {};
  return pageMetadata({
    title: `${ruleSetName(part.name)} - Interspan`,
    description: `${part.lead} ${part.rules.length} rules, each with where the system keeps it.`,
    path: `/skills/${part.name.toLowerCase()}/`,
    markdown: true,
  });
}

export default async function Page(props: { params: Promise<{ part: string }> }) {
  const part = find((await props.params).part);
  if (!part) notFound();
  return (
    <Doc path={`/skills/${part.name.toLowerCase()}/`} name={ruleSetName(part.name)} lead={part.lead}>
      <Rules part={part.name} rules={part.rules} />
    </Doc>
  );
}
