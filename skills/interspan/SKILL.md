---
name: interspan
description: Rules for type, color, motion, states, side panels and how parts stand together on pages, docs and apps. Use when building, styling or reviewing any page or component, or when Interspan components are in the project.
---

# Interspan

66 rules in eight parts. Each names where Interspan keeps it: a token, a component or a check. When the project uses Interspan, use the token or component named instead of writing a value.

## How to use it

The request after /interspan says what to do:

- Build: make the page or component, then check it against every rule below.
- Review: list each rule a file breaks, with the line. Change nothing.
- Fix: change the file until it breaks no rule, and say what changed.
- Explain: answer with the rule and where the system keeps it.

## Typography

Type, measure and alignment.

- One type scale. A size that is not on it does not exist. Kept in: `--interspan-font-*`, `lint-values`.
- One size per level. Things a person reads as peers (a field's words, a button's, an option, a row of a table, a line in the same group) are one size, whatever component draws them. Labels and column names sit a step under them. Kept in: `--interspan-control-font`, `Section`, `Form`, `measure`.
- A parent never reads smaller than what it holds: a section's name is at least its items' size, a page title at least a section's. Only a number made to be the hero (a stat, a price) stands over its name, on purpose. Kept in: `Section`, `Heading`, `measure`.
- On a phone, body text is the input's size (16), so a field never reads larger than the words, options and rows around it, and the browser never zooms into it. An app has three sizes there: 22 for the title, 16 for a section's name and what is typed, 13 for everything else, its tables and buttons too. Kept in: `--interspan-font-body`, `--interspan-size-input-phone`.
- Two weights. Hierarchy comes from size and space before weight. Kept in: `--interspan-font-weight-regular`, `--interspan-font-weight-strong`.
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
- A button names what it does.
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
- Focus on a field is one hairline of ink, however it was reached. On anything pressed it shows from the keyboard only, as a soft gray ring round the control's edge, or the component's own rule or tint. Kept in: `:focus-visible`, `--interspan-color-focus-ring`, `--interspan-size-focus`.
- An error sits under its field and says what to do. Kept in: `Field error`.
- A form that cannot go on says why under the first field in its way, in a word or two, and puts the reader there. Kept in: `Field required`, `Select required`, `Checkbox required`.
- Nothing takes the focus on load. It moves when someone acts, to what they opened, and goes back when that closes. Kept in: `Inspector`, `Dialog`, `AgentWorkspace`.
- What scrolls can be scrolled from the keyboard, and what a picture or a column of buttons says is written for a screen reader too. Kept in: `ScrollArea`, `Table hideName`, `Kbd`.
- Hover effects only where there is a pointer that hovers. Kept in: `@media (hover: hover)`.
- A copy answers in place. No toast. Kept in: `Code copy`, `CodeBlock`.

## Stability

Shifts, corners and tokens.

- Nothing on the page shifts when something loads, changes state or is pointed at. Kept in: `CodeBlock`, `measure`.
- Square corners and hairlines. Depth is a line, never a shadow. A site that wants round corners sets data-shape="round" on html once; never round one part by hand. Kept in: `--interspan-radius`, `--interspan-radius-surface`, `--interspan-radius-mark`, `--interspan-size-line`.
- Two control heights. There is no third. Kept in: `--interspan-control-small-height`, `--interspan-control-large-height`.
- Every value is a token. The build fails on one that is not. Kept in: `lint-values`.
- Every edge is measured at five window widths before it ships. Kept in: `measure`.

## Panels

Side panels, inspectors and details.

- A panel about the selected thing docks beside the work and never covers it. On a phone it takes the screen until closed. Kept in: `Dock`, `--interspan-size-inspector`.
- Three levels of text in a panel: its title, a section's name, the content. Nothing else gets a size or weight of its own. Kept in: `Inspector`, `InspectorSection`.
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
- A label stands 12 from what it names, whatever it names: a field's box, a list's first line, a slider's thumb, a meter's bar, a Segmented's options. Never closer than the lines it names stand to each other: a label is shorter than a line, so at the same step it reads as closer. Every label on a page stands the same step, so a field, a list and a slider under one another line up. Next to type at title size the step grows, so its descenders keep their room. Kept in: `Field`, `Select`, `Slider`, `Meter`, `Progress`, `RadioGroup`, `Segmented hideLabel={false}`, `Stat`.
- A note stands 8 under what it is about, closer than a label stands over it: a hint or an error under its field. A key under a bar is the bar's label set under it, a label's step off. Kept in: `Field hint`, `Field error`, `Progress`.
- The lines of one list stand 8 apart, mark to mark (a line every 24), closer than its label stands over them (12) and the list stands to what follows (24). Checkboxes in a run are one list, as a RadioGroup's options are. A line is pressed whole and lines touch, so each is a 24 high target. Kept in: `RadioGroup`, `Checkbox`.
- Items that can run to two lines stand further apart than the lines inside one item, or a wrapped item reads as two. So a List of sentences steps 16 where a list of single choices steps 8. Kept in: `List`, `RadioGroup`.
- A value that moves with a control sits beside it in a width kept for its longest value, never inside the label, so neither the label nor the track moves as it changes. Kept in: `Slider format`, `Meter`.
- A page title heads what it names, so it stands at least as far over the first part as the parts stand from each other (40), never closer, or it reads as one more part. Kept in: `Heading`, `Narrow`, `Page layout="app"`, `measure`.
- Words that say what a button does are its label: a label's step (12) over the row of buttons, not a part's step off. A Section in an app sets this for words over a Row. Kept in: `Section`, `Row`, `Text`.
- In a grid of small groups (stats, figures), rows stand a part's step apart, at least twice what a group holds inside, so each reads as one. Kept in: `Grid`, `Stat`.
- A container lays out its own parts: Form its fields, a named Section its settings, Narrow a door, Dialog its body. A page puts parts in them and never picks a gap; Stack is for inside one part. Kept in: `Form`, `Section`, `Narrow`, `Dialog actions`, `Page layout="app"`.
- A gap is measured between what is seen: words from their capitals to their baseline, a control from its fill, a finger's empty target given back. Kept in: `text-box: trim-both cap alphabetic`, `Slider`, `Checkbox`, `measure`.

## Screens

How parts stand together on a page people work in.

- A page is a document or an app, and says which. An app starts close under the header, its sections stand closer and its title is set at title size. Kept in: `Page layout="app"`.
- A title and its line and its actions are one unit. The action a page is for sits on its title's line. Kept in: `Heading`.
- One task alone stands in one narrow column in the middle of the window, at the site's scale: a title, then the form. Kept in: `Page layout="door"`, `Narrow`.
- Each level of a screen is one step down: page title, section name, content. A part never brings a size of its own. Kept in: `Heading`, `Section`, `Inspector`.
- A screen you work in has a toolbar on one baseline, the work under it, and a status line at its foot. What holds still (a scale, a name column) stays put while the work scrolls under it. Kept in: `AppFrame`.
- Opening a panel over the work never narrows the work, so nothing under it moves or redraws. Kept in: `AppFrame inspector`.
- A screen is done when it holds at 320 wide, with its menu open, its longest words wrapped, its text at twice the size and nothing in its lists. The first screen of a desktop shows none of these. Kept in: `npm run measure`.
- On a phone long words take their own line. A reference table's third column stands under its row, two fields in a row stack, and a wide drawing scrolls rather than shrinks. Kept in: `Table under`, `Row`, `Diagram`.
