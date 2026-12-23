import { Doc } from "@/components/doc";
import { Gallery } from "@/components/gallery-index";
import { pageMetadata } from "@/components/meta";
import { CHART_ITEMS, COMPONENT_GROUPS } from "@/components/nav";
import { leadOf } from "@/components/leads";

const LEAD = "Every component, live, in groups by what it is for.";

export const metadata = pageMetadata({
  title: "Components - Interspan",
  description: "React and SolidJS components for pages, docs and dashboards. One package per framework, with props and source on each page.",
  path: "/pages/components/",
  markdown: true,
});

const GROUPS = [...COMPONENT_GROUPS, { name: "Charts", items: CHART_ITEMS }];

export default function Page() {
  return (
    <Doc path="/pages/components/" name="Components" lead={LEAD} parts={GROUPS.map((g) => g.name)}>
      <Gallery groups={GROUPS.map((g) => ({ name: g.name, items: g.items.map((i) => ({ name: i.name, lead: leadOf(i.name) })) }))} />
    </Doc>
  );
}
