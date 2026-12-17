import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Doc } from "@/components/doc";
import { Gallery } from "@/components/gallery-index";
import { pageMetadata } from "@/components/meta";
import { CHART_ITEMS, COMPONENT_GROUPS, hrefOf } from "@/components/nav";

const LEAD = "Every component, live, in groups by what it is for.";

export const metadata = pageMetadata({
  title: "Components · Interspan",
  description: "React and SolidJS components for pages, docs and dashboards. One package per framework, with props and source on each page.",
  path: "/pages/components/",
});

/** A component's lead, read from its own page when the site is built, so it is written once. */
function leadOf(name: string) {
  const source = readFileSync(join(process.cwd(), "app", hrefOf(name).slice(1), "page.tsx"), "utf8");
  return (source.match(/const LEAD = "([^"]*)"/) ?? source.match(/<Doc [^>]*lead="([^"]*)"/))?.[1] ?? "";
}

const GROUPS = [...COMPONENT_GROUPS, { name: "Charts", items: CHART_ITEMS }];

export default function Page() {
  return (
    <Doc path="/pages/components/" name="Components" lead={LEAD}>
      <Gallery groups={GROUPS.map((g) => ({ name: g.name, items: g.items.map((i) => ({ name: i.name, lead: leadOf(i.name) })) }))} />
    </Doc>
  );
}
