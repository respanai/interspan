import type { LinkGroup } from "interspan/pages";

/** Every component with a page of its own, in groups by what it is for, with the names people also search for. */
const GROUPS_AS_WRITTEN: { name: string; items: { name: string; also: string }[] }[] = [
  {
    name: "Actions",
    items: [
      { name: "Button", also: "cta" },
      { name: "Menu", also: "dropdown actions overflow more export" },
      { name: "ContextMenu", also: "right click long press actions" },
      { name: "SplitButton", also: "split button dropdown copy page menu" },
      { name: "Link", also: "anchor href" },
      { name: "LinkCard", also: "card integration partner" },
      { name: "CallToAction", also: "cta banner" },
    ],
  },
  {
    name: "Forms",
    items: [
      { name: "Form", also: "form fields submit actions sign in sign up narrow" },
      { name: "Field", also: "input text form textarea" },
      { name: "Select", also: "dropdown form choice" },
      { name: "Picker", also: "dropdown filter multiselect date range combobox toolbar" },
      { name: "Filters", also: "filter bar facets query toolbar clear search" },
      { name: "Toolbar", also: "control row columns table actions view export align" },
      { name: "Checkbox", also: "tick toggle" },
      { name: "RadioGroup", also: "radio options choice" },
      { name: "Segmented", also: "segmented control toggle group button group mode tool switch" },
      { name: "Slider", also: "range zoom volume threshold" },
      { name: "Switch", also: "toggle on off setting preference cookie billing" },
      { name: "Stepper", also: "number input counter quantity plus minus spin" },
      { name: "OneTimeCode", also: "otp 2fa verification code pin" },
      { name: "Writing", also: "textarea editor title" },
      { name: "FileButton", also: "upload file input" },
      { name: "Dropzone", also: "upload drag drop" },
    ],
  },
  {
    name: "Navigation",
    items: [
      { name: "Page", also: "header footer navbar layout shell" },
      { name: "Breadcrumb", also: "path trail" },
      { name: "Contents", also: "table of contents toc" },
      { name: "Tabs", also: "switch panels" },
      { name: "LinkRow", also: "categories filter" },
      { name: "Pager", also: "previous next pagination" },
      { name: "Command", also: "search command palette cmdk" },
      { name: "ModeSwitch", also: "dark light theme toggle" },
    ],
  },
  {
    name: "Text",
    items: [
      { name: "Heading", also: "title header page title section description actions" },
      { name: "Prose", also: "markdown typography article" },
      { name: "List", also: "bullets numbers" },
      { name: "Steps", also: "instructions how to" },
      { name: "Quote", also: "blockquote testimonial" },
      { name: "Callout", also: "alert note banner admonition" },
      { name: "Badge", also: "tag label chip pill status method http" },
      { name: "Compare", also: "do dont good bad right wrong example" },
      { name: "Sidenote", also: "margin note footnote" },
      { name: "Accordion", also: "faq disclosure collapse" },
      { name: "Clauses", also: "terms legal policy" },
      { name: "Code", also: "snippet pre kbd key" },
      { name: "CodeGroup", also: "code tabs languages" },
    ],
  },
  {
    name: "Data and media",
    items: [
      { name: "ScrollArea", also: "scroll overflow fade" },
      { name: "ArtifactFrame", also: "iframe preview sandbox agent" },
      { name: "Avatar", also: "person agent initials picture" },
      { name: "Award", also: "badge achievement medal trophy earned profile" },
      { name: "Comment", also: "review reply thread" },
      { name: "DiffBlock", also: "patch code change pull request" },
      { name: "EmptyState", also: "blank first run zero" },
      { name: "PromptBar", also: "composer chat input sticky" },
      { name: "TerminalFrame", also: "console shell" },
      { name: "ChatWorkspace", also: "chat conversation messages composer" },
      { name: "MessageRun", also: "chat speaker grouped messages bubble avatar" },
      { name: "ChatReference", also: "chat thread artifact file attachment link" },
      { name: "AgentWorkspace", also: "agent workspace chat transcript composer fixed prompt screen phone" },
      { name: "AppFrame", also: "app frame toolbar canvas status bar workspace editor timeline board screen shell" },
      { name: "Inspector", also: "side panel sheet drawer details properties dock selected" },
      { name: "Table", also: "grid columns" },
      { name: "Video", also: "player video frame scrubber playback controls toolbar rotate speed live" },
      { name: "Figures", also: "stats metrics kpi numbers" },
      { name: "WorkBoard", also: "kanban list issues cards workflow status worktag priority labels" },
      { name: "WorkTag", also: "label chip issue color" },
      { name: "Rows", also: "posts releases list" },
      { name: "Figure", also: "image video caption" },
      { name: "Tiles", also: "cards gallery grid" },
      { name: "FileGrid", also: "media library files folders" },
    ],
  },
  {
    name: "Overlays",
    items: [
      { name: "Dialog", also: "modal popup" },
      { name: "Popover", also: "panel floating flyout filter disclosure" },
      { name: "Toast", also: "toaster snackbar notification sonner alert undo" },
      { name: "Tooltip", also: "hover card popover hint" },
    ],
  },
];

/** Within a group, names run alphabetically, so anyone can find one; the side menu and every index read this list. */
export const COMPONENT_GROUPS = GROUPS_AS_WRITTEN.map((g) => ({ ...g, items: [...g.items].sort((a, b) => a.name.localeCompare(b.name)) }));

/** Every component, in the order of its group. */
export const COMPONENTS = COMPONENT_GROUPS.flatMap((g) => g.items.map((i) => i.name));

/** Charts, from interspan/charts. */
export const CHART_ITEMS = [
  { name: "LineChart", also: "time series graph" },
  { name: "AreaChart", also: "stacked area graph" },
  { name: "BarChart", also: "column histogram graph" },
  { name: "Sparkline", also: "trend mini chart" },
  { name: "Stat", also: "kpi metric number change delta" },
  { name: "Meter", also: "usage limit quota" },
  { name: "Progress", also: "progress bar stacked done labeled completion" },
].sort((a, b) => a.name.localeCompare(b.name));
export const CHARTS = CHART_ITEMS.map((i) => i.name);

/** A component's or foundation's page address: its name in kebab case. */
export const hrefOf = (name: string) => `/pages/${name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}/`;

/** The foundations, each with a page of its tokens. The header's Docs, Components and Skills open the index pages,
   so the nav lists only what is under them. */
export const FOUNDATIONS = ["Color", "Type", "Space", "Layout", "Motion", "Mode"];

const page = (name: string) => ({ name, href: hrefOf(name) });

/** The skill's rule sets, each a page. */
export const SKILL_PARTS = ["Typography", "Emphasis", "Motion", "Interaction", "Stability", "Panels", "Screens"];
/** A rule set's name: the foundations have a Motion too. */
export const ruleSetName = (part: string) => `${part} rules`;

export const GROUPS: LinkGroup[] = [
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
  ...COMPONENT_GROUPS.map((g) => ({ name: g.name, items: g.items.map((i) => page(i.name)) })),
  { name: "Charts", items: CHARTS.map(page) },
];

