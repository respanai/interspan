import type { NavGroup } from "interspan/pages";

/** Every component with a page of its own. */
export const COMPONENTS = [
  "Accordion",
  "Button",
  "Callout",
  "Code",
  "Command",
  "Contents",
  "Dialog",
  "Field",
  "Figure",
  "Figures",
  "Link",
  "List",
  "Prose",
  "Quote",
  "Rows",
  "Sidenote",
  "Table",
  "Tabs",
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
    name: "Craft",
    items: [
      { name: "Rules", href: "/craft/" },
      ...["Set", "Mean", "Move", "Respond", "Hold"].map((name) => ({ name, href: `/craft/${name.toLowerCase()}/` })),
    ],
  },
  { name: "Foundations", items: ["Color", "Type", "Space", "Layout", "Motion", "Theme"].map(page) },
  {
    name: "Components",
    items: COMPONENTS.map(page),
  },
];

