import { Button, Code, Field, Stack, Table, Text } from "interspan/pages";
import type { Rule } from "@/components/rule";

// The rules of the system, in parts named for what you are doing when you need them.
// A rule says where the system keeps it, so it is a spec, not advice. "No" specimens break the rule on purpose.

const wrong = { fontFamily: "inherit" } as const;

export const parts: { name: string; lead: string; rules: Rule[] }[] = [
  {
    name: "Typography",
    lead: "Type, measure and alignment.",
    rules: [
      {
        rule: "One type scale. A size that is not on it does not exist.",
        kept: ["--interspan-font-*", "lint-values"],
        yes: (
          <Stack gap={12}>
            <Text size="heading">Heading</Text>
            <Text size="body">Body under it</Text>
            <Text size="label" tone="secondary">
              A note
            </Text>
          </Stack>
        ),
        no: (
          <div style={{ ...wrong, display: "grid", gap: 3 }}>
            <div style={{ fontSize: 23, fontWeight: 700 }}>Heading</div>
            <div style={{ fontSize: 15.5, fontWeight: 600 }}>Body under it</div>
            <div style={{ fontSize: 11, opacity: 0.6 }}>A note</div>
          </div>
        ),
      },
      {
        rule: "One size per level. Things a person reads as peers (a field’s words, a button’s, an option, a row of a table, a line in the same group) are one size, whatever component draws them. Labels and column names sit a step under them.",
        kept: ["--interspan-control-font", "Section", "Form", "measure"],
      },
      {
        rule: "A parent never reads smaller than what it holds: a section’s name is at least its items’ size, a page title at least a section’s. Only a number made to be the hero (a stat, a price) stands over its name, on purpose.",
        kept: ["Section", "Heading", "measure"],
      },
      {
        rule: "On a phone, body text is the input’s size (16), so a field never reads larger than the words, options and rows around it, and the browser never zooms into it. An app has three sizes there: 22 for the title, 16 for a section’s name and what is typed, 13 for everything else, its tables and buttons too.",
        kept: ["--interspan-font-body", "--interspan-size-input-phone"],
      },
      {
        rule: "Two weights, and a third only for the name of what is unread. Hierarchy comes from size and space before weight.",
        kept: ["--interspan-font-weight-regular", "--interspan-font-weight-strong", "--interspan-font-weight-unread"],
      },
      {
        rule: "A line of reading text stops at about seventy characters.",
        kept: ["--interspan-size-measure"],
      },
      {
        rule: "Edges align by the letters, not by the boxes around them.",
        kept: ["text-box: trim-both cap alphabetic", "measure"],
      },
      {
        rule: "Numbers in a column take equal widths and align at the end.",
        kept: ['align: "end"'],
        yes: (
          <Table
            columns={[{ name: "Run" }, { name: "Time", align: "end" }]}
            rows={[
              ["First", "1,111 ms"],
              ["Second", "88 ms"],
            ]}
          />
        ),
        no: (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 14 }}>
            <span>First</span>
            <span>1,111 ms</span>
            <span>Second</span>
            <span>88 ms</span>
          </div>
        ),
      },
      {
        rule: "Real characters: × for times, − for minus, … for more, curly quotes.",
        yes: <Text size="lead">2 × 4 − 1 “seven”</Text>,
        no: <Text size="lead">2 x 4 - 1 "seven"</Text>,
      },
    ],
  },
  {
    name: "Emphasis",
    lead: "Color, weight and words.",
    rules: [
      {
        rule: "Color means something or it is gray. Red failed, orange warns, green worked.",
        kept: [
          "--interspan-color-error",
          "--interspan-color-warning",
          "--interspan-color-success",
          "--interspan-color-focus-ring",
        ],
      },
      {
        rule: "One palette. Every color is a gray, black, white or a hue from it, or a mix of two. Nothing has colors of its own: not video, borders or focus.",
        kept: ["--interspan-color-gray-1…9", "--interspan-color-black", "--interspan-color-white", "color-mix(in oklch, …)"],
      },
      {
        rule: "An action that deletes or cannot be undone is a danger button where it is offered, and again in the dialog that confirms it. Red means only that. In a row of a table, where it repeats on every line, it is a plain button that opens that dialog: a red fill per row shouts.",
        kept: ["Button danger", "Dialog tone=\"danger\""],
      },
      {
        rule: "A button whose action runs stays the same size, in the same place and fill, with a ring where its words were. Its words never change to Saving, and nothing beside it moves.",
        kept: ["Button pending"],
      },
      {
        rule: "One filled action in view, and at most one bracket button on a page. Everything beside it is quieter.",
        kept: ["Button primary", "Button bracket", "Button secondary"],
        yes: (
          <>
            <Button size="small" variant="primary">
              Publish
            </Button>
            <Button size="small" variant="secondary">
              Preview
            </Button>
          </>
        ),
        no: (
          <>
            <Button size="small" variant="primary">
              Publish
            </Button>
            <Button size="small" variant="primary">
              Preview
            </Button>
          </>
        ),
      },
      {
        rule: "Sentence case and the fewest words. Never “successfully”, never “please”.",
        yes: <Text size="body">Draft saved</Text>,
        no: <Text size="body">Your Draft Was Successfully Saved!</Text>,
      },
      {
        rule: "No words joined by a dot or a bar, no small label line over a heading, no 01, 02 numbering and no colored left border. A comma or a line of its own does it.",
        kept: ["interspan lint --words"],
      },
      {
        rule: "A badge marks an exception a person must notice, never the default state or a plain detail.",
        kept: ["Badge"],
      },
      {
        rule: "A button names what it does.",
        yes: (
          <Button size="small" variant="primary">
            Send invite
          </Button>
        ),
        no: (
          <Button size="small" variant="primary">
            Submit
          </Button>
        ),
      },
      {
        rule: "A chart always shows a point that stands alone, such as a value between two gaps.",
        kept: ["LineChart", "Sparkline"],
      },
      {
        rule: "Numbers carry their unit and one precision: 1.2K, $40, 12 ms.",
        yes: <Text size="body">1.2K requests cost $40 at 12 ms each</Text>,
        no: <Text size="body">1200.00 requests cost 40 at 0.012s each</Text>,
      },
    ],
  },
  {
    name: "Motion",
    lead: "Arrive, leave and press.",
    rules: [
      {
        rule: "Something moves only because someone acted. Nothing moves on load or on scroll.",
        kept: ["Motion"],
      },
      {
        rule: "Nothing grows or shrinks. A thing arrives a short way off and fades in.",
        kept: ["--interspan-travel", "lint-values"],
      },
      {
        rule: "Leaving is faster than arriving.",
        kept: [
          "--interspan-duration-arrive",
          "--interspan-duration-leave",
          "--interspan-ease-arrive",
          "--interspan-ease-leave",
        ],
      },
      {
        rule: "What is used many times a minute does not move: tabs, keys, the next tip along a row.",
        kept: ["Tabs", "Tooltip"],
      },
      {
        rule: "Asked for less motion, things fade in place. Color still changes.",
        kept: ["prefers-reduced-motion", "--interspan-travel: 0px"],
      },
      {
        rule: "A mode switch changes every color at once.",
        kept: ["ModeSwitch"],
      },
    ],
  },
  {
    name: "Interaction",
    lead: "States, touch and the keyboard.",
    rules: [
      {
        rule: "Rest, hover, press and focus each look different, and none of them changes a size.",
        kept: ["--interspan-color-bg-inverse-hover", "--interspan-color-bg-inverse-pressed"],
        yes: (
          <Button size="large" variant="primary">
            Hold me
          </Button>
        ),
      },
      {
        rule: "A finger gets 44 pixels, whatever the size of the control.",
        kept: ["--interspan-size-target"],
      },
      {
        rule: "Focus on a field is one hairline of ink, however it was reached. On anything pressed it shows from the keyboard only, as a soft gray ring round the control’s edge, or the component’s own rule or tint.",
        kept: [":focus-visible", "--interspan-color-focus-ring", "--interspan-size-focus"],
      },
      {
        rule: "An error sits under its field and says what to do.",
        kept: ["Field error"],
        yes: <Field size="large" label="Email" name="email-yes" defaultValue="name@" error="Add the part after @" />,
        no: <Text size="body">Error: invalid input.</Text>,
      },
      {
        rule: "A form that cannot go on says why under the first field in its way, in a word or two, and puts the reader there.",
        kept: ["Field required", "Select required", "Checkbox required"],
      },
      {
        rule: "Nothing takes the focus on load. It moves when someone acts, to what they opened, and goes back when that closes.",
        kept: ["Inspector", "Dialog", "AgentWorkspace"],
      },
      {
        rule: "What scrolls can be scrolled from the keyboard, and what a picture or a column of buttons says is written for a screen reader too.",
        kept: ["ScrollArea", "Table hideName", "Kbd"],
      },
      {
        rule: "Hover effects only where there is a pointer that hovers.",
        kept: ["@media (hover: hover)"],
      },
      {
        rule: "A copy answers in place. No toast.",
        kept: ["Code copy", "CodeBlock"],
        yes: <Code copy>npm install</Code>,
      },
    ],
  },
  {
    name: "Stability",
    lead: "Shifts, corners and tokens.",
    rules: [
      {
        rule: "Nothing on the page shifts when something loads, changes state or is pointed at.",
        kept: ["CodeBlock", "measure"],
      },
      {
        rule: "What is on its way keeps its room: one skeleton in the shape of what is coming. Never several in a row, and never a flash of the empty state first.",
      },
      {
        rule: "Square corners and hairlines. Depth is a line, never a shadow. A site that wants round corners sets data-shape=\"round\" on html once; never round one part by hand.",
        kept: ["--interspan-radius", "--interspan-radius-surface", "--interspan-radius-mark", "--interspan-size-line"],
      },
      {
        rule: "Two control heights. There is no third.",
        kept: ["--interspan-control-small-height", "--interspan-control-large-height"],
      },
      {
        rule: "Every value is a token. The build fails on one that is not.",
        kept: ["lint-values"],
      },
      {
        rule: "Every edge is measured at five window widths before it ships.",
        kept: ["measure"],
      },
    ],
  },
  {
    name: "Panels",
    lead: "Side panels, inspectors and details.",
    rules: [
      {
        rule: "A panel about the selected thing docks beside the work and never covers it. On a phone it takes the screen until closed.",
        kept: ["Dock", "--interspan-size-inspector"],
      },
      {
        rule: "Three levels of text in a panel: its title, a section’s name, the content. Nothing else gets a size or weight of its own.",
        kept: ["Inspector", "InspectorSection"],
      },
      {
        rule: "The state shows once, as a badge on the line under the title.",
        kept: ["Inspector status"],
      },
      {
        rule: "Named facts go one per row with their names in one column. A fact is never a sentence.",
        kept: ["Properties"],
      },
      {
        rule: "Sections part by a hairline and one space. No section sets its own gaps.",
        kept: ["InspectorSection"],
      },
      {
        rule: "A panel says nothing its title or the work beside it already says. What cannot apply is left out.",
      },
      {
        rule: "Short details show in full. A panel folds nothing a reader would open every time.",
        kept: ["InspectorSection"],
      },
      {
        rule: "An app screen is one screen: the window never scrolls, its regions do.",
        kept: ['Page layout="screen"', "ChatWorkspace", "AgentWorkspace", "AppFrame", "Dock", "ScrollArea"],
      },
      {
        rule: "A link in a panel shows its line under the pointer only. Its place, a value beside a name, says what it is.",
        kept: ["Link", "Properties"],
      },
    ],
  },
  {
    name: "Proximity",
    lead: "What stands close belongs together.",
    rules: [
      {
        rule: "Space says what belongs together. Every step out is wider than every step inside: the gaps within a part are always smaller than the gap around it.",
        kept: ["measure"],
        yes: (
          <Stack gap={24}>
            <Field label="Name" name="yes-name" placeholder="Tidewater Lab" />
            <Field label="Region" name="yes-region" placeholder="US West" />
          </Stack>
        ),
        no: (
          <div style={{ ...wrong, display: "grid", gap: 6 }}>
            <Text size="label" tone="secondary">Name</Text>
            <div style={{ marginTop: 18, height: 32, background: "var(--interspan-color-bg-subtle)" }} />
            <Text size="label" tone="secondary">Region</Text>
            <div style={{ marginTop: 18, height: 32, background: "var(--interspan-color-bg-subtle)" }} />
          </div>
        ),
      },
      {
        rule: "One ladder of steps, from inside a part out: 8 between the lines of one list and from a box to its note (--interspan-gap-item), 12 from a label to what it names (--interspan-gap-label), 24 between the parts of a group (--interspan-gap-part), 40 from standalone fields to their buttons and between the parts of a page, 64 and more between sections. Compact forms inside panels keep fields and actions 16 apart.",
        kept: ["--interspan-gap-item", "--interspan-gap-label", "--interspan-gap-part", "--interspan-space-40", "--interspan-layout-section"],
      },
      {
        rule: "A label stands 12 from what it names, whatever it names: a field’s box, a list’s first line, a slider’s thumb, a meter’s bar, a Segmented’s options. Never closer than the lines it names stand to each other: a label is shorter than a line, so at the same step it reads as closer. Every label on a page stands the same step, so a field, a list and a slider under one another line up. Next to type at title size the step grows, so its descenders keep their room.",
        kept: ["Field", "Select", "Slider", "Meter", "Progress", "RadioGroup", "Segmented hideLabel={false}", "Stat"],
      },
      {
        rule: "A note stands 8 under what it is about, closer than a label stands over it: a hint or an error under its field. A key under a bar is the bar’s label set under it, a label’s step off.",
        kept: ["Field hint", "Field error", "Progress"],
      },
      {
        rule: "The lines of one list stand 8 apart, mark to mark (a line every 24), closer than its label stands over them (12) and the list stands to what follows (24). Checkboxes in a run are one list, as a RadioGroup’s options are. A line is pressed whole and lines touch, so each is a 24 high target.",
        kept: ["RadioGroup", "Checkbox"],
      },
      {
        rule: "Items that can run to two lines stand further apart than the lines inside one item, or a wrapped item reads as two. So a List of sentences steps 16 where a list of single choices steps 8.",
        kept: ["List", "RadioGroup"],
      },
      {
        rule: "A value that moves with a control sits beside it in a width kept for its longest value, never inside the label, so neither the label nor the track moves as it changes.",
        kept: ["Slider format", "Meter"],
      },
      {
        rule: "A page title heads what it names, so it stands at least as far over the first part as the parts stand from each other (40), never closer, or it reads as one more part.",
        kept: ["Heading", "Narrow", 'Page layout="app"', "measure"],
      },
      {
        rule: "Words that say what a button does are its label: a label’s step (12) over the row of buttons, not a part’s step off. A Section in an app sets this for words over a Row.",
        kept: ["Section", "Row", "Text"],
      },
      {
        rule: "In a grid of small groups (stats, figures), rows stand a part’s step apart, at least twice what a group holds inside, so each reads as one.",
        kept: ["Grid", "Stat"],
      },
      {
        rule: "A container lays out its own parts: Form its fields, a named Section its settings, Narrow a door, Dialog its body. A page puts parts in them and never picks a gap; Stack is for inside one part.",
        kept: ["Form", "Section", "Narrow", "Dialog actions", 'Page layout="app"'],
      },
      {
        rule: "A gap is measured between what is seen: words from their capitals to their baseline, a control from its fill, a finger’s empty target given back.",
        kept: ["text-box: trim-both cap alphabetic", "Slider", "Checkbox", "measure"],
      },
    ],
  },
  {
    name: "Screens",
    lead: "How parts stand together on a page people work in.",
    rules: [
      {
        rule: "A page is a document or an app, and says which. An app starts close under the header, its sections stand closer and its title is set at title size.",
        kept: ['Page layout="app"'],
      },
      {
        rule: "A title and its line and its actions are one unit. The action a page is for sits on its title’s line.",
        kept: ["Heading"],
      },
      {
        rule: "One task alone stands in one narrow column in the middle of the window, at the site’s scale: a title, then the form.",
        kept: ['Page layout="door"', "Narrow"],
      },
      {
        rule: "Each level of a screen is one step down: page title, section name, content. A part never brings a size of its own.",
        kept: ["Heading", "Section", "Inspector"],
      },
      {
        rule: "A screen you work in has a toolbar on one baseline, the work under it, and a status line at its foot. What holds still (a scale, a name column) stays put while the work scrolls under it.",
        kept: ["AppFrame"],
      },
      {
        rule: "Opening a panel over the work never narrows the work, so nothing under it moves or redraws.",
        kept: ["AppFrame inspector"],
      },
      {
        rule: "Before showing work, delete what a person can do without, then look again and delete more, with the code it leaves behind.",
      },
      {
        rule: "A screen is done when it holds at 320 wide, with its menu open, its longest words wrapped, its text at twice the size and nothing in its lists. The first screen of a desktop shows none of these.",
        kept: ["npm run measure"],
      },
      {
        rule: "On a phone long words take their own line. A reference table’s third column stands under its row, two fields in a row stack, and a wide drawing scrolls rather than shrinks.",
        kept: ["Table under", "Row", "Diagram"],
      },
    ],
  },
];

export const learnedFrom = [
  { name: "Emil Kowalski, animations.dev", topic: "Motion", href: "https://animations.dev" },
  {
    name: "Apple Human Interface Guidelines",
    topic: "Platform",
    href: "https://developer.apple.com/design/human-interface-guidelines",
  },
  { name: "Material Design, motion", topic: "Motion", href: "https://m3.material.io/styles/motion/overview" },
  { name: "IBM Carbon", topic: "Tokens, spacing", href: "https://carbondesignsystem.com" },
  { name: "Nielsen Norman Group, form white space", topic: "Proximity", href: "https://www.nngroup.com/articles/form-design-white-space/" },
  { name: "Shopify Polaris", topic: "Content", href: "https://polaris.shopify.com" },
  { name: "GitHub Primer", topic: "Access", href: "https://primer.style" },
  { name: "Vercel Web Interface Guidelines", topic: "Web defaults", href: "https://vercel.com/design/guidelines" },
  {
    name: "Robert Bringhurst, The Elements of Typographic Style",
    topic: "Type",
    href: "https://en.wikipedia.org/wiki/The_Elements_of_Typographic_Style",
  },
  { name: "Matthew Butterick, Practical Typography", topic: "Type", href: "https://practicaltypography.com" },
];
