import type { LinkGroup } from "interspan/pages";

type Item = { name: string; also: string };

/** Every component with a page of its own, in groups by what it is for, with the names people also search for. */
const GROUPS_AS_WRITTEN: { name: string; items: Item[] }[] = [
  {
    name: "Actions",
    items: [
      { name: "Button", also: "cta submit loading pending spinner disabled icon round pill" },
      { name: "Menu", also: "dropdown actions overflow more export" },
      { name: "ContextMenu", also: "right click long press actions" },
      { name: "SplitButton", also: "split button dropdown copy page menu" },
      { name: "Refresh", also: "reload sync update stale freshness retry" },
      { name: "Link", also: "anchor href" },
      { name: "LinkCard", also: "card integration partner" },
      { name: "CallToAction", also: "cta banner" },
    ],
  },
  {
    name: "Forms",
    items: [
      { name: "Form", also: "form fields submit actions sign in login sign up narrow error" },
      { name: "Field", also: "input text form textarea number password email error validation autocomplete" },
      { name: "Select", also: "dropdown form choice" },
      { name: "Picker", also: "dropdown filter multiselect tags date picker datepicker calendar range combobox autocomplete tree toolbar" },
      { name: "Filters", also: "filter bar facets query toolbar clear search sort" },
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
      { name: "EmojiPicker", also: "emoji smiley reaction" },
      { name: "DecorationPicker", also: "avatar frame decoration badge cosmetic profile" },
      { name: "ThemePicker", also: "theme skin color cat otter pixel" },
      { name: "Dropzone", also: "upload drag drop file loading" },
      { name: "PictureCrop", also: "crop photo image avatar profile drag zoom pinch" },
    ],
  },
  {
    name: "Navigation",
    items: [
      { name: "PageActions", also: "title header buttons filters search toolbar actions" },
      { name: "Page", also: "header footer navbar navigation sidebar side nav layout shell app responsive mobile phone skip link" },
      { name: "Breadcrumb", also: "path trail" },
      { name: "Contents", also: "table of contents toc" },
      { name: "Tabs", also: "switch panels wizard" },
      { name: "StickyRow", also: "sticky pinned fixed tabs filters toolbar scroll subheader" },
      { name: "LinkRow", also: "categories filter" },
      { name: "Pager", also: "previous next pagination" },
      { name: "Command", also: "search command palette cmdk shortcut keyboard" },
      { name: "ModeSwitch", also: "dark light theme toggle" },
    ],
  },
  {
    name: "Text",
    items: [
      { name: "Heading", also: "title header page title section description actions h1 facts properties" },
      { name: "Text", also: "typography size tone paragraph h1 display heading label" },
      { name: "Prose", also: "markdown mdx typography article" },
      { name: "List", also: "bullets numbers" },
      { name: "Steps", also: "instructions how to wizard timeline" },
      { name: "Quote", also: "blockquote testimonial" },
      { name: "Callout", also: "alert note banner admonition warning" },
      { name: "Amount", also: "number format compact currency money percent duration exact" },
      { name: "Name", also: "entity project person model truncate ellipsis link logo mark" },
      { name: "Time", also: "relative time ago date timestamp timezone time zone utc local" },
      { name: "Badge", also: "tag label chip pill status method http" },
      { name: "Compare", also: "do dont good bad right wrong example" },
      { name: "Sidenote", also: "margin note footnote" },
      { name: "Accordion", also: "faq disclosure collapse" },
      { name: "Clauses", also: "terms legal policy" },
      { name: "Code", also: "snippet pre kbd key keyboard shortcut highlight shiki syntax copy clipboard" },
      { name: "CodeGroup", also: "code tabs languages" },
    ],
  },
  {
    name: "Data and media",
    items: [
      { name: "ScrollArea", also: "scroll overflow fade" },
      { name: "Avatar", also: "person agent initials picture image group stack facepile decoration frame" },
      { name: "ProfileCard", also: "press card popover person user mini profile player click PressCard" },
      { name: "ProfileHeader", also: "player card user header person title level streak stats" },
      { name: "Recap", also: "report card summary daily weekly monthly wrapped digest versus compare" },
      { name: "ProfileBanner", also: "cover header scene pixel animated profile person card" },
      { name: "Award", also: "badge achievement medal trophy earned profile" },
      { name: "EmptyState", also: "blank first run zero 404 not found error" },
      { name: "AppFrame", also: "app frame toolbar canvas status bar workspace editor timeline board screen shell" },
      { name: "Inspector", also: "side panel sheet drawer details properties dock selected" },
      { name: "SidePanel", also: "assistant chat drawer sidebar copilot help resize" },
      { name: "Table", also: "grid columns data table sort pagination rows properties" },
      { name: "Video", also: "player video frame scrubber playback controls toolbar rotate speed live" },
      { name: "Figures", also: "stats metrics kpi numbers" },
      { name: "WorkBoard", also: "kanban list issues cards workflow status worktag priority labels" },
      { name: "MonthCalendar", also: "calendar month events schedule holidays launches time off agenda drag move" },
      { name: "YearCalendar", also: "calendar year overview months events" },
      { name: "IssueKey", also: "issue id identifier priority linear ticket mono" },
      { name: "Bracket", also: "knockout tournament cup playoffs matches rounds final" },
      { name: "OrgChart", also: "organization team hierarchy reports manager tree people" },
      { name: "WorkStatus", also: "issue state icon progress triage backlog done" },
      { name: "WorkTag", also: "label chip issue color" },
      { name: "Rows", also: "posts releases list" },
      { name: "Figure", also: "image picture video caption" },
      { name: "Tiles", also: "cards gallery grid card image" },
      { name: "ProviderLogo", also: "openai anthropic google llm vendor icon brand" },
      { name: "CountryFlag", also: "country location place city emoji" },
      { name: "BrandMark", also: "github slack logo icon company brand" },
      { name: "Diagram", also: "mermaid flowchart sequence graph" },
      { name: "FileGrid", also: "media library files folders" },
    ],
  },
  {
    name: "Chat and agents",
    items: [
      { name: "ArtifactFrame", also: "iframe preview sandbox agent" },
      { name: "Comment", also: "review reply thread" },
      { name: "DiffBlock", also: "patch code change pull request" },
      { name: "PromptBar", also: "composer chat input sticky" },
      { name: "TerminalFrame", also: "console shell" },
      { name: "ChatWorkspace", also: "chat conversation messages composer" },
      { name: "MessageRun", also: "chat speaker grouped messages bubble avatar" },
      { name: "MessageMedia", also: "chat photos pictures images video gallery collage attachments imessage" },
      { name: "ChatReference", also: "chat thread artifact file attachment link" },
      { name: "AgentWorkspace", also: "agent workspace chat transcript composer fixed prompt screen phone" },
      { name: "Message", also: "chat bubble turn thinking edit actions assistant user" },
      { name: "PromptBox", also: "prompt input composer chat textarea send model attachments ask" },
      { name: "ToolChain", also: "tool call steps activity reasoning agent run trace" },
    ],
  },
  {
    name: "Overlays",
    items: [
      { name: "Dialog", also: "modal popup confirm sheet" },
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
  { name: "LineChart", also: "time series graph trend forecast" },
  { name: "AreaChart", also: "stacked area graph" },
  { name: "BarChart", also: "column histogram graph" },
  { name: "Heatmap", also: "heat map github contribution graph activity calendar punch card" },
  { name: "PresenceMap", also: "working hours activity online away status timeline actogram schedule" },
  { name: "RadarChart", also: "spider web star hexagon skills stats ability player profile comparison" },
  { name: "ChartPanel", also: "chart card actions export csv expand download view data grafana panel" },
  { name: "Sparkline", also: "trend mini chart" },
  { name: "Stat", also: "kpi metric number change delta" },
  { name: "TopLists", also: "ranked list top referrers breakdown leaderboard bar list key legend" },
  { name: "Summary", also: "entity card hover card preview profile details" },
  { name: "Meter", also: "usage limit quota share percent" },
  { name: "Progress", also: "progress bar loading stacked done labeled completion" },
].sort((a, b) => a.name.localeCompare(b.name));
export const CHARTS = CHART_ITEMS.map((i) => i.name);

/** A component's or foundation's page address: its name in kebab case. */
export const hrefOf = (name: string) => `/pages/${name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()}/`;

/** Things with a name of their own that live on another component's page. */
const LIVES_ON: Record<string, string> = {
  AvatarStack: "Avatar", Calendar: "Picker", Change: "Stat", Chart: "LineChart", CodeBlock: "Code", Grid: "Layout", Highlight: "Code", HoverCard: "Tooltip", Kbd: "Code",
  Method: "Badge", Properties: "Inspector", Row: "Layout", Separator: "Layout", Stack: "Layout", Status: "Badge", TabLinks: "Tabs", TimeZone: "Time", VideoFrame: "Video",
};
const PAGES = () => new Set([...COMPONENTS, ...CHARTS, ...FOUNDATIONS].map(hrefOf));
/** The page something is shown on, by its component name or its name in the registry (code-group). Undefined when it has none. */
export function pageOf(name: string) {
  const own = name.replace(/(^|-)(\w)/g, (_, _dash, letter: string) => letter.toUpperCase());
  const href = hrefOf(LIVES_ON[own] ?? own);
  return PAGES().has(href) ? href : undefined;
}

/** The foundations, each with a page of its tokens. The header's Docs, Components and Skills open the index pages,
   so the nav lists only what is under them. */
export const FOUNDATIONS = ["Color", "Type", "Space", "Layout", "Motion", "Mode"];

const page = (name: string) => ({ name, href: hrefOf(name) });

/** The skill's rule sets, each a page. */
export const SKILL_PARTS = ["Typography", "Emphasis", "Motion", "Interaction", "Stability", "Panels", "Proximity", "Screens"];
/** A rule set's name, "Panel rules": the foundations have a Motion too. */
export const ruleSetName = (part: string) => `${part.replace(/^(Panel|Screen)s$/, "$1")} rules`;

export const GROUPS: LinkGroup[] = [
  {
    name: "Start",
    items: [
      { name: "Install", href: "/pages/install/" },
      { name: "Hooks", href: "/pages/hooks/" },
      { name: "Language", href: "/pages/language/" },
      { name: "Docs sites", href: "/pages/docs-sites/" },
      { name: "Agents", href: "/pages/agents/" },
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

