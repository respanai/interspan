---
name: interspan
description: Rules for type, color, motion, states, side panels and how parts stand together on pages, docs and apps. Use when building, styling or reviewing any page or component, or when Interspan components are in the project.
---

# Interspan

71 rules in eight parts. Each names where Interspan keeps it: a token, a component or a check. When the project uses Interspan, use the token or component named instead of writing a value.

## How to use it

The request after /interspan says what to do:

- Build: make the page or component, then check it against every rule below.
- Review: list each rule a file breaks, with the line. Change nothing.
- Fix: change the file until it breaks no rule, and say what changed.
- Explain: answer with the rule and where the system keeps it.

## Set up

React 19:

```tsx
// npm i interspan
import "interspan/pages/style.css"; // once, in the root layout
import { Button, Page, Stack, Text } from "interspan/pages";
import { LineChart } from "interspan/charts";
```

SolidJS 1.9 has the same components and props:

```tsx
// npm i https://github.com/respanai/interspan/releases/download/v0.237.0/interspan-solid-0.237.0.tgz
import "@interspan/solid/style.css";
import { Button, Page, Stack, Text } from "@interspan/solid";
```

Components take no className and no style. Wrap the app in Page, or give an element around them the class interspan.

## Components

Read a component's page before using it, for its props and examples: https://interspan.respan.ai/pages/button.md. All pages: https://interspan.respan.ai/llms.txt.

### Actions

- [Button](https://interspan.respan.ai/pages/button.md): An action. Primary, bracket, secondary, plain or danger.
- [CallToAction](https://interspan.respan.ai/pages/call-to-action.md): The close of a page or a post: one line and one action.
- [ContextMenu](https://interspan.respan.ai/pages/context-menu.md): The menu a right click opens.
- [Link](https://interspan.respan.ai/pages/link.md): A link in a sentence or on a line of its own.
- [LinkCard](https://interspan.respan.ai/pages/link-card.md): A link to one thing elsewhere: its name, with a logo and a line if it has them.
- [Menu](https://interspan.respan.ai/pages/menu.md): A button that opens a list of actions.
- [Refresh](https://interspan.respan.ai/pages/refresh.md): Reads data again, and says how old it is.
- [SplitButton](https://interspan.respan.ai/pages/split-button.md): One action, joined to a button that opens its close relatives.

### Forms

- [Checkbox](https://interspan.respan.ai/pages/checkbox.md): A box to tick beside what it means.
- [DecorationPicker](https://interspan.respan.ai/pages/decoration-picker.md): What someone earned to wear on their picture, picked on the picture and its banner.
- [Dropzone](https://interspan.respan.ai/pages/dropzone.md): An area that takes dropped files.
- [EmojiPicker](https://interspan.respan.ai/pages/emoji-picker.md): A button that opens emoji to react with, and the few used most beside it.
- [Field](https://interspan.respan.ai/pages/field.md): A label, a box to write in and one error.
- [FileButton](https://interspan.respan.ai/pages/file-button.md): A button that opens the file picker, and names what was chosen beside it.
- [Filters](https://interspan.respan.ai/pages/filters.md): What narrows a page or a table, in one row.
- [Form](https://interspan.respan.ai/pages/form.md): Fields, the buttons for them and a line under, set out so no page picks a gap.
- [OneTimeCode](https://interspan.respan.ai/pages/one-time-code.md): One box per character.
- [Picker](https://interspan.respan.ai/pages/picker.md): What a toolbar picks with: one look for one choice, many, or a span of days.
- [PictureCrop](https://interspan.respan.ai/pages/picture-crop.md): The part of a picture that shows, set by dragging.
- [RadioGroup](https://interspan.respan.ai/pages/radio-group.md): A label over a few choices, one of which is picked.
- [Segmented](https://interspan.respan.ai/pages/segmented.md): A tool’s few modes side by side, one chosen.
- [Select](https://interspan.respan.ai/pages/select.md): A label, one choice from a list and a place for one error, in a form. A toolbar uses Picker.
- [Slider](https://interspan.respan.ai/pages/slider.md): A value along a range, set by dragging.
- [Stepper](https://interspan.respan.ai/pages/stepper.md): A whole number set by steps, or typed.
- [Switch](https://interspan.respan.ai/pages/switch.md): A setting that is on or off, and applies as it changes.
- [ThemePicker](https://interspan.respan.ai/pages/theme-picker.md): A theme for the whole site, just for fun, and remembered.
- [Toolbar](https://interspan.respan.ai/pages/toolbar.md): Controls on the page’s four columns.
- [Writing](https://interspan.respan.ai/pages/writing.md): A place to write without a box.

### Navigation

- [Breadcrumb](https://interspan.respan.ai/pages/breadcrumb.md): Where a page sits, from the top down to it.
- [Command](https://interspan.respan.ai/pages/command.md): Site search. Opens pages, copies values, runs actions.
- [Contents](https://interspan.respan.ai/pages/contents.md): Links to the parts of this page.
- [LinkRow](https://interspan.respan.ai/pages/link-row.md): The categories of an index, the current one marked.
- [ModeSwitch](https://interspan.respan.ai/pages/mode-switch.md): Turns the whole site light or dark, and remembers the choice.
- [Page](https://interspan.respan.ai/pages/page.md): The header, contents and footer every page sits in.
- [PageActions](https://interspan.respan.ai/pages/page-actions.md): What a page can do, on its title’s line.
- [Pager](https://interspan.respan.ai/pages/pager.md): The page before and the page after, at the end of a page in a series.
- [StickyRow](https://interspan.respan.ai/pages/sticky-row.md): Tabs and filters that stay in view.
- [Tabs](https://interspan.respan.ai/pages/tabs.md): Views of one thing, one open at a time.

### Text

- [Accordion](https://interspan.respan.ai/pages/accordion.md): Questions that open to show their answers.
- [Amount](https://interspan.respan.ai/pages/amount.md): A short number. The exact one is under the pointer.
- [Badge](https://interspan.respan.ai/pages/badge.md): A short tag beside a name, and the method before an endpoint.
- [Callout](https://interspan.respan.ai/pages/callout.md): A note beside the text.
- [Clauses](https://interspan.respan.ai/pages/clauses.md): Numbered sections for terms and policies.
- [Code](https://interspan.respan.ai/pages/code.md): Code in a sentence or a block, colored, or a key to press.
- [CodeGroup](https://interspan.respan.ai/pages/code-group.md): One piece of code written several ways.
- [Compare](https://interspan.respan.ai/pages/compare.md): The right way beside the wrong way.
- [Heading](https://interspan.respan.ai/pages/heading.md): A title, the line under it and its actions, spaced as one unit.
- [List](https://interspan.respan.ai/pages/list.md): Bullets, numbers, ruled lines or a compact plain list.
- [Name](https://interspan.respan.ai/pages/name.md): What a thing is called: a project, a person, a model.
- [Prose](https://interspan.respan.ai/pages/prose.md): Styles for plain HTML, from Markdown or a CMS.
- [Quote](https://interspan.respan.ai/pages/quote.md): Words someone said, and who said them.
- [Sidenote](https://interspan.respan.ai/pages/sidenote.md): A note in the margin, level with the paragraph it belongs to.
- [Steps](https://interspan.respan.ai/pages/steps.md): Steps to follow in order.
- [Text](https://interspan.respan.ai/pages/text.md): Every word on a page. The size sets its weight, line height and letter spacing.
- [Time](https://interspan.respan.ai/pages/time.md): When something was, or will be. The exact time is under the pointer.

### Data and media

- [AppFrame](https://interspan.respan.ai/pages/app-frame.md): A screen to work in: toolbar, scrolling canvas, status line, details beside it.
- [Avatar](https://interspan.respan.ai/pages/avatar.md): The square mark of a person, an agent or the system.
- [Award](https://interspan.respan.ai/pages/award.md): Something earned, on a profile, a board or after a name.
- [Bracket](https://interspan.respan.ai/pages/bracket.md): A knockout: who met whom, who went on, and the way to the final.
- [BrandMark](https://interspan.respan.ai/pages/brand-mark.md): The mark of a site people sign in with, connect or follow you on.
- [CountryFlag](https://interspan.respan.ai/pages/country-flag.md): A country’s flag, for where someone or something is.
- [Diagram](https://interspan.respan.ai/pages/diagram.md): A drawing from Mermaid text, in the page’s own type and colors.
- [EmptyState](https://interspan.respan.ai/pages/empty-state.md): An empty screen with one clear next step.
- [Figure](https://interspan.respan.ai/pages/figure.md): A picture or a silent loop, with its caption.
- [Figures](https://interspan.respan.ai/pages/figures.md): A row of key numbers, each with its label.
- [FileGrid](https://interspan.respan.ai/pages/file-grid.md): Folders and files to browse.
- [Inspector](https://interspan.respan.ai/pages/inspector.md): One selected thing, in detail, beside the work or over it.
- [IssueKey](https://interspan.respan.ai/pages/issue-key.md): An issue’s key before its title, with how urgent it is.
- [MonthCalendar](https://interspan.respan.ai/pages/month-calendar.md): A month as a page, with everything on it written out: time off, launches, holidays, goals.
- [OrgChart](https://interspan.respan.ai/pages/org-chart.md): Who reports to whom, joined by lines.
- [ProfileBanner](https://interspan.respan.ai/pages/profile-banner.md): The head of a person’s page or card: the scene of what they earned. It moves for five seconds, then under a pointer.
- [ProfileCard](https://interspan.respan.ai/pages/profile-card.md): A person in little, opened by a press on their name or picture.
- [ProfileHeader](https://interspan.respan.ai/pages/profile-header.md): A person’s page starts with them, as a player’s card does.
- [ProviderLogo](https://interspan.respan.ai/pages/provider-logo.md): A model provider’s logo, as tall as the capitals beside it.
- [Recap](https://interspan.respan.ai/pages/recap.md): How a day, a week or a month went, on one card that is read in seconds.
- [Rows](https://interspan.respan.ai/pages/rows.md): A list of things, one per line: links to open, or rows to choose from beside their detail.
- [ScrollArea](https://interspan.respan.ai/pages/scroll-area.md): A region that scrolls on its own and fades where there is more.
- [SidePanel](https://interspan.respan.ai/pages/side-panel.md): A chat, or other help, that stays beside every page of an app.
- [Table](https://interspan.respan.ai/pages/table.md): Rows and columns of words and numbers.
- [Tiles](https://interspan.respan.ai/pages/tiles.md): Pictures that open something, each over its title.
- [Video](https://interspan.respan.ai/pages/video.md): A video in a black frame, with its controls along the foot.
- [WorkBoard](https://interspan.respan.ai/pages/work-board.md): Issues as a grouped list or a board. Drag a card to move it, or use its menu.
- [WorkStatus](https://interspan.respan.ai/pages/work-status.md): The mark of a work item’s status, as issue trackers draw it.
- [WorkTag](https://interspan.respan.ai/pages/work-tag.md): A label on a work item, in its own color.
- [YearCalendar](https://interspan.respan.ai/pages/year-calendar.md): A year in twelve small months, with the days that hold something marked.

### Chat and agents

- [AgentWorkspace](https://interspan.respan.ai/pages/agent-workspace.md): An agent’s screen: the work scrolls, the prompt stays, details stand beside it.
- [ArtifactFrame](https://interspan.respan.ai/pages/artifact-frame.md): A page, report or prototype an agent made, shown in a sandbox.
- [ChatReference](https://interspan.respan.ai/pages/chat-reference.md): A link to a thread, an artifact or a file, inside a conversation.
- [ChatWorkspace](https://interspan.respan.ai/pages/chat-workspace.md): A conversation in one reading column, with the prompt always in reach.
- [Comment](https://interspan.respan.ai/pages/comment.md): A comment on a document or a change, with what it quotes, its replies and its actions.
- [DiffBlock](https://interspan.respan.ai/pages/diff-block.md): A file’s change, from unified diff text.
- [Message](https://interspan.respan.ai/pages/message.md): One turn of a conversation with an agent: who, when, and what they said.
- [MessageMedia](https://interspan.respan.ai/pages/message-media.md): Pictures and videos in a message, and the ones about to be sent.
- [MessageRun](https://interspan.respan.ai/pages/message-run.md): Messages in a row from one speaker, named once.
- [PromptBar](https://interspan.respan.ai/pages/prompt-bar.md): Holds the composer at the foot of a thread, over a hairline.
- [PromptBox](https://interspan.respan.ai/pages/prompt-box.md): Where a message to an agent is written. It grows with the words.
- [TerminalFrame](https://interspan.respan.ai/pages/terminal-frame.md): A frame for an embedded terminal, with keys and a status line.
- [ToolChain](https://interspan.respan.ai/pages/tool-chain.md): What an agent did, step by step. Each step opens to its detail.

### Overlays

- [Dialog](https://interspan.respan.ai/pages/dialog.md): A card over the page for one short task.
- [Popover](https://interspan.respan.ai/pages/popover.md): A button that opens a small panel.
- [Toast](https://interspan.respan.ai/pages/toast.md): Says how something you started turned out.
- [Tooltip](https://interspan.respan.ai/pages/tooltip.md): A few words on hover or focus. A hover card previews a link.

### Charts

- [AreaChart](https://interspan.respan.ai/pages/area-chart.md): Parts of a whole over time, stacked.
- [BarChart](https://interspan.respan.ai/pages/bar-chart.md): A bar for each row. Series stack.
- [ChartPanel](https://interspan.respan.ai/pages/chart-panel.md): A chart with its name, its figure and what can be done with it.
- [Heatmap](https://interspan.respan.ai/pages/heatmap.md): How much happened, day by day or hour by hour.
- [LineChart](https://interspan.respan.ai/pages/line-chart.md): Values over time, one line per series.
- [Meter](https://interspan.respan.ai/pages/meter.md): How much of a limit is used.
- [PresenceMap](https://interspan.respan.ai/pages/presence-map.md): When someone is at work, to the minute.
- [Progress](https://interspan.respan.ai/pages/progress.md): How far a body of work has come, part by part.
- [RadarChart](https://interspan.respan.ai/pages/radar-chart.md): Six strengths as one shape, against what is typical.
- [Sparkline](https://interspan.respan.ai/pages/sparkline.md): A trend in the space of a word.
- [Stat](https://interspan.respan.ai/pages/stat.md): One number, and how it moved.
- [Summary](https://interspan.respan.ai/pages/summary.md): What is known about one thing, in a card.
- [TopLists](https://interspan.respan.ai/pages/top-lists.md): The first few of something, most first.

## Typography

Type, measure and alignment.

- One type scale. A size that is not on it does not exist. Kept in: `--interspan-font-*`, `lint-values`.
- One size per level. Things a person reads as peers (a field’s words, a button’s, an option, a row of a table, a line in the same group) are one size, whatever component draws them. Labels and column names sit a step under them. Kept in: `--interspan-control-font`, `Section`, `Form`, `measure`.
- A parent never reads smaller than what it holds: a section’s name is at least its items’ size, a page title at least a section’s. Only a number made to be the hero (a stat, a price) stands over its name, on purpose. Kept in: `Section`, `Heading`, `measure`.
- On a phone, body text is the input’s size (16), so a field never reads larger than the words, options and rows around it, and the browser never zooms into it. An app has three sizes there: 22 for the title, 16 for a section’s name and what is typed, 13 for everything else, its tables and buttons too. Kept in: `--interspan-font-body`, `--interspan-size-input-phone`.
- Two weights, and a third only for the name of what is unread. Hierarchy comes from size and space before weight. Kept in: `--interspan-font-weight-regular`, `--interspan-font-weight-strong`, `--interspan-font-weight-unread`.
- A line of reading text stops at about seventy characters. Kept in: `--interspan-size-measure`.
- Edges align by the letters, not by the boxes around them. Kept in: `text-box: trim-both cap alphabetic`, `measure`.
- Numbers in a column take equal widths and align at the end. Kept in: `align: "end"`.
- Real characters: × for times, − for minus, … for more, curly quotes.

## Emphasis

Color, weight and words.

- Color means something or it is gray. Red failed, orange warns, green worked. Kept in: `--interspan-color-error`, `--interspan-color-warning`, `--interspan-color-success`, `--interspan-color-focus-ring`.
- One palette. Every color is a gray, black, white or a hue from it, or a mix of two. Nothing has colors of its own: not video, borders or focus. Kept in: `--interspan-color-gray-1…9`, `--interspan-color-black`, `--interspan-color-white`, `color-mix(in oklch, …)`.
- An action that deletes or cannot be undone is a danger button where it is offered, and again in the dialog that confirms it. Red means only that. In a row of a table, where it repeats on every line, it is a plain button that opens that dialog: a red fill per row shouts. Kept in: `Button danger`, `Dialog tone="danger"`.
- A button whose action runs stays the same size, in the same place and fill, with a ring where its words were. Its words never change to Saving, and nothing beside it moves. Kept in: `Button pending`.
- One filled action in view, and at most one bracket button on a page. Everything beside it is quieter. Kept in: `Button primary`, `Button bracket`, `Button secondary`.
- Sentence case and the fewest words. Never “successfully”, never “please”.
- No words joined by a dot or a bar, no small label line over a heading, no 01, 02 numbering and no colored left border. A comma or a line of its own does it. Kept in: `interspan lint --words`.
- A badge marks an exception a person must notice, never the default state or a plain detail. Kept in: `Badge`.
- A button names what it does.
- A chart always shows a point that stands alone, such as a value between two gaps. Kept in: `LineChart`, `Sparkline`.
- Numbers carry their unit and one precision: 1.2K, $40, 12 ms.

## Motion

Arrive, leave and press.

- Something moves only because someone acted. Nothing moves on load or on scroll. Kept in: `Motion`.
- Nothing grows or shrinks. A thing arrives a short way off and fades in. Kept in: `--interspan-travel`, `lint-values`.
- Leaving is faster than arriving. Kept in: `--interspan-duration-arrive`, `--interspan-duration-leave`, `--interspan-ease-arrive`, `--interspan-ease-leave`.
- What is used many times a minute does not move: tabs, keys, the next tip along a row. Kept in: `Tabs`, `Tooltip`.
- Asked for less motion, things fade in place. Color still changes. Kept in: `prefers-reduced-motion`, `--interspan-travel: 0px`.
- A mode switch changes every color at once. Kept in: `ModeSwitch`.

## Interaction

States, touch and the keyboard.

- Rest, hover, press and focus each look different, and none of them changes a size. Kept in: `--interspan-color-bg-inverse-hover`, `--interspan-color-bg-inverse-pressed`.
- A finger gets 44 pixels, whatever the size of the control. Kept in: `--interspan-size-target`.
- Focus on a field is one hairline of ink, however it was reached. On anything pressed it shows from the keyboard only, as a soft gray ring round the control’s edge, or the component’s own rule or tint. Kept in: `:focus-visible`, `--interspan-color-focus-ring`, `--interspan-size-focus`.
- An error sits under its field and says what to do. Kept in: `Field error`.
- A form that cannot go on says why under the first field in its way, in a word or two, and puts the reader there. Kept in: `Field required`, `Select required`, `Checkbox required`.
- Nothing takes the focus on load. It moves when someone acts, to what they opened, and goes back when that closes. Kept in: `Inspector`, `Dialog`, `AgentWorkspace`.
- What scrolls can be scrolled from the keyboard, and what a picture or a column of buttons says is written for a screen reader too. Kept in: `ScrollArea`, `Table hideName`, `Kbd`.
- Hover effects only where there is a pointer that hovers. Kept in: `@media (hover: hover)`.
- A copy answers in place. No toast. Kept in: `Code copy`, `CodeBlock`.

## Stability

Shifts, corners and tokens.

- Nothing on the page shifts when something loads, changes state or is pointed at. Kept in: `CodeBlock`, `measure`.
- What is on its way keeps its room: one skeleton in the shape of what is coming. Never several in a row, and never a flash of the empty state first.
- Square corners and hairlines. Depth is a line, never a shadow. A site that wants round corners sets data-shape="round" on html once; never round one part by hand. Kept in: `--interspan-radius`, `--interspan-radius-surface`, `--interspan-radius-mark`, `--interspan-size-line`.
- Two control heights. There is no third. Kept in: `--interspan-control-small-height`, `--interspan-control-large-height`.
- Every value is a token. The build fails on one that is not. Kept in: `lint-values`.
- Every edge is measured at five window widths before it ships. Kept in: `measure`.

## Panels

Side panels, inspectors and details.

- A panel about the selected thing docks beside the work and never covers it. On a phone it takes the screen until closed. Kept in: `Dock`, `--interspan-size-inspector`.
- Three levels of text in a panel: its title, a section’s name, the content. Nothing else gets a size or weight of its own. Kept in: `Inspector`, `InspectorSection`.
- The state shows once, as a badge on the line under the title. Kept in: `Inspector status`.
- Named facts go one per row with their names in one column. A fact is never a sentence. Kept in: `Properties`.
- Sections part by a hairline and one space. No section sets its own gaps. Kept in: `InspectorSection`.
- A panel says nothing its title or the work beside it already says. What cannot apply is left out.
- Short details show in full. A panel folds nothing a reader would open every time. Kept in: `InspectorSection`.
- An app screen is one screen: the window never scrolls, its regions do. Kept in: `Page layout="screen"`, `ChatWorkspace`, `AgentWorkspace`, `AppFrame`, `Dock`, `ScrollArea`.
- A link in a panel shows its line under the pointer only. Its place, a value beside a name, says what it is. Kept in: `Link`, `Properties`.

## Proximity

What stands close belongs together.

- Space says what belongs together. Every step out is wider than every step inside: the gaps within a part are always smaller than the gap around it. Kept in: `measure`.
- One ladder of steps, from inside a part out: 8 between the lines of one list and from a box to its note (--interspan-gap-item), 12 from a label to what it names (--interspan-gap-label), 24 between the parts of a group (--interspan-gap-part), 40 from standalone fields to their buttons and between the parts of a page, 64 and more between sections. Compact forms inside panels keep fields and actions 16 apart. Kept in: `--interspan-gap-item`, `--interspan-gap-label`, `--interspan-gap-part`, `--interspan-space-40`, `--interspan-layout-section`.
- A label stands 12 from what it names, whatever it names: a field’s box, a list’s first line, a slider’s thumb, a meter’s bar, a Segmented’s options. Never closer than the lines it names stand to each other: a label is shorter than a line, so at the same step it reads as closer. Every label on a page stands the same step, so a field, a list and a slider under one another line up. Next to type at title size the step grows, so its descenders keep their room. Kept in: `Field`, `Select`, `Slider`, `Meter`, `Progress`, `RadioGroup`, `Segmented hideLabel={false}`, `Stat`.
- A note stands 8 under what it is about, closer than a label stands over it: a hint or an error under its field. A key under a bar is the bar’s label set under it, a label’s step off. Kept in: `Field hint`, `Field error`, `Progress`.
- The lines of one list stand 8 apart, mark to mark (a line every 24), closer than its label stands over them (12) and the list stands to what follows (24). Checkboxes in a run are one list, as a RadioGroup’s options are. A line is pressed whole and lines touch, so each is a 24 high target. Kept in: `RadioGroup`, `Checkbox`.
- Items that can run to two lines stand further apart than the lines inside one item, or a wrapped item reads as two. So a List of sentences steps 16 where a list of single choices steps 8. Kept in: `List`, `RadioGroup`.
- A value that moves with a control sits beside it in a width kept for its longest value, never inside the label, so neither the label nor the track moves as it changes. Kept in: `Slider format`, `Meter`.
- A page title heads what it names, so it stands at least as far over the first part as the parts stand from each other (40), never closer, or it reads as one more part. Kept in: `Heading`, `Narrow`, `Page layout="app"`, `measure`.
- Words that say what a button does are its label: a label’s step (12) over the row of buttons, not a part’s step off. A Section in an app sets this for words over a Row. Kept in: `Section`, `Row`, `Text`.
- In a grid of small groups (stats, figures), rows stand a part’s step apart, at least twice what a group holds inside, so each reads as one. Kept in: `Grid`, `Stat`.
- A container lays out its own parts: Form its fields, a named Section its settings, Narrow a door, Dialog its body. A page puts parts in them and never picks a gap; Stack is for inside one part. Kept in: `Form`, `Section`, `Narrow`, `Dialog actions`, `Page layout="app"`.
- A gap is measured between what is seen: words from their capitals to their baseline, a control from its fill, a finger’s empty target given back. Kept in: `text-box: trim-both cap alphabetic`, `Slider`, `Checkbox`, `measure`.

## Screens

How parts stand together on a page people work in.

- A page is a document or an app, and says which. An app starts close under the header, its sections stand closer and its title is set at title size. Kept in: `Page layout="app"`.
- A title and its line and its actions are one unit. The action a page is for sits on its title’s line. Kept in: `Heading`.
- One task alone stands in one narrow column in the middle of the window, at the site’s scale: a title, then the form. Kept in: `Page layout="door"`, `Narrow`.
- Each level of a screen is one step down: page title, section name, content. A part never brings a size of its own. Kept in: `Heading`, `Section`, `Inspector`.
- A screen you work in has a toolbar on one baseline, the work under it, and a status line at its foot. What holds still (a scale, a name column) stays put while the work scrolls under it. Kept in: `AppFrame`.
- Opening a panel over the work never narrows the work, so nothing under it moves or redraws. Kept in: `AppFrame inspector`.
- Before showing work, delete what a person can do without, then look again and delete more, with the code it leaves behind.
- A screen is done when it holds at 320 wide, with its menu open, its longest words wrapped, its text at twice the size and nothing in its lists. The first screen of a desktop shows none of these. Kept in: `npm run measure`.
- On a phone long words take their own line. A reference table’s third column stands under its row, two fields in a row stack, and a wide drawing scrolls rather than shrinks. Kept in: `Table under`, `Row`, `Diagram`.
