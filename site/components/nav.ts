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
  "Field",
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
];

/** A component's name in words, where it is not its name in code. */
const LABELS: Record<string, string> = { OneTimeCode: "One-time code" };
export const labelOf = (name: string) => LABELS[name] ?? name;

/** A component's or foundation's page address: its name in kebab case. */
export const hrefOf = (name: string) => `/pages/${name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}/`;

/** The foundations, each with a page of its tokens. */
export const FOUNDATIONS = ["Color", "Type", "Space", "Layout", "Motion", "Mode"];

const page = (name: string) => ({ name: labelOf(name), href: hrefOf(name) });

export const GROUPS: NavGroup[] = [
  {
    name: "Start",
    items: [
      { name: "Overview", href: "/pages/" },
      { name: "Install", href: "/pages/install/" },
      { name: "Changelog", href: "/pages/changelog/" },
    ],
  },
  {
    name: "Skills",
    items: [
      { name: "Agent skill", href: "/skills/" },
      ...["Typography", "Emphasis", "Motion", "Interaction", "Stability"].map((name) => ({
        name,
        href: `/skills/${name.toLowerCase()}/`,
      })),
    ],
  },
  { name: "Foundations", items: FOUNDATIONS.map(page) },
  {
    name: "Components",
    items: COMPONENTS.map(page),
  },
];

