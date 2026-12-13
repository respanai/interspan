import type { NavGroup } from "interspan/pages";

/** Every component with a page of its own. */
export const COMPONENTS = [
  "Accordion",
  "Breadcrumb",
  "Button",
  "CallToAction",
  "Callout",
  "Checkbox",
  "Clauses",
  "Code",
  "CodeGroup",
  "Command",
  "Contents",
  "Dialog",
  "Dropzone",
  "Field",
  "FileButton",
  "FileGrid",
  "Figure",
  "Figures",
  "Link",
  "LinkCard",
  "LinkRow",
  "List",
  "OneTimeCode",
  "Page",
  "Pager",
  "Prose",
  "Quote",
  "RadioGroup",
  "Rows",
  "Select",
  "Sidenote",
  "Steps",
  "Table",
  "Tabs",
  "Tiles",
  "Tooltip",
  "Writing",
];

/** Charts, from interspan/charts. */
export const CHARTS = ["LineChart", "AreaChart", "BarChart", "Sparkline", "Stat", "Meter"];

/** A component's or foundation's page address: its name in kebab case. */
export const hrefOf = (name: string) => `/pages/${name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}/`;

/** The foundations, each with a page of its tokens. The header's Docs, Components and Skills open the index pages,
   so the nav lists only what is under them. */
export const FOUNDATIONS = ["Color", "Type", "Space", "Layout", "Motion", "Mode"];

const page = (name: string) => ({ name, href: hrefOf(name) });

/** The skill's rule sets, each a page. */
export const SKILL_PARTS = ["Typography", "Emphasis", "Motion", "Interaction", "Stability"];
/** A rule set's name: the foundations have a Motion too. */
export const ruleSetName = (part: string) => `${part} rules`;

export const GROUPS: NavGroup[] = [
  {
    name: "Start",
    items: [
      { name: "Install", href: "/pages/install/" },
      { name: "Changelog", href: "/pages/changelog/" },
    ],
  },
  {
    name: "Skills",
    items: SKILL_PARTS.map((name) => ({ name: ruleSetName(name), href: `/skills/${name.toLowerCase()}/` })),
  },
  { name: "Foundations", items: FOUNDATIONS.map(page) },
  {
    name: "Components",
    items: COMPONENTS.map(page),
  },
  { name: "Charts", items: CHARTS.map(page) },
];

