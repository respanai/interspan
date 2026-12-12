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

const page = (name: string) => ({ name, href: `/pages/${name.toLowerCase()}/` });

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
      { name: "Overview", href: "/skills/" },
      ...["Typography", "Emphasis", "Motion", "Interaction", "Stability"].map((name) => ({
        name,
        href: `/skills/${name.toLowerCase()}/`,
      })),
    ],
  },
  { name: "Foundations", items: ["Color", "Type", "Space", "Layout", "Motion", "Mode"].map(page) },
  {
    name: "Components",
    items: COMPONENTS.map(page),
  },
];

