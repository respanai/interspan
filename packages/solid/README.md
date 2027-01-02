# Interspan

Interspan for SolidJS: an open source design system by [Respan](https://respan.ai). One package, one stylesheet. Built from scratch, with no dependencies beyond SolidJS.

[Docs](https://interspan.respan.ai), [Components](https://interspan.respan.ai/pages/components/), [Blocks](https://interspan.respan.ai/blocks/), [Changelog](https://interspan.respan.ai/pages/changelog/), [GitHub](https://github.com/respanai/interspan)

## Install

It is not on npm yet. [Install](https://interspan.respan.ai/pages/install/) has the command, from the GitHub release.

SolidJS 1.9, which SolidStart uses. A new Vite project comes with SolidJS 2, which it does not support.

Import the stylesheet once, in your root layout. It carries the tokens, the fonts and every component. Take out the stylesheet your starter came with: Vite's `index.css` centers the page and changes its headings.

```tsx
import "@interspan/solid/style.css";
```

## Use

```tsx
import { Button, Page, Row, Section, Stack, Text } from "@interspan/solid";

export default function Home() {
  return (
    <Page brand={{ logo: "Acme", href: "/", label: "Acme" }} home="/">
      <Section>
        <Stack gap={24}>
          <Text as="h1" size="display">Hello</Text>
          <Row>
            <Button variant="primary">Start</Button>
          </Row>
        </Stack>
      </Section>
    </Page>
  );
}
```

SolidStart and vite-plugin-solid compile the components with the app, so they render on the server and hydrate; other bundlers get them compiled for the browser. Hooks are Solid primitives that return accessors: `createMode()`, `createMono()`, `createCopy()`. Header and Page draw `search` and `actions` in the row and in the phone menu, and a Page with `header="side"` draws its brand in the sidebar too, so write them inline. For React, install [interspan](https://www.npmjs.com/package/interspan).

Defaults cover the common case: a Button is small and secondary, Text is body size, and a Stack leaves 24px between its children.

## What is in it

| Group | Parts |
| --- | --- |
| Actions | Button, CallToAction, ContextMenu, Link, LinkCard, Menu, Refresh, SplitButton |
| Forms | Checkbox, DecorationPicker, Dropzone, EmojiPicker, Field, FileButton, Filters, Form, OneTimeCode, Picker, PictureCrop, RadioGroup, Segmented, Select, Slider, Stepper, Switch, ThemePicker, Toolbar, Writing |
| Navigation | Breadcrumb, Command, Contents, LinkRow, ModeSwitch, Page, PageActions, Pager, StickyRow, Tabs |
| Text | Accordion, Amount, Badge, Callout, Clauses, Code, CodeGroup, Compare, Heading, List, Name, Prose, Quote, Sidenote, Steps, Text, Time |
| Data and media | AppFrame, Avatar, Award, Bracket, BrandMark, CountryFlag, Diagram, EmptyState, Figure, Figures, FileGrid, Inspector, IssueKey, MonthCalendar, OrgChart, ProfileBanner, ProfileCard, ProfileHeader, ProviderLogo, Recap, Rows, ScrollArea, SidePanel, Table, Tiles, Video, WorkBoard, WorkStatus, WorkTag, YearCalendar |
| Chat and agents | AgentWorkspace, ArtifactFrame, ChatReference, ChatWorkspace, Comment, DiffBlock, Message, MessageMedia, MessageRun, PromptBar, PromptBox, TerminalFrame, ToolChain |
| Overlays | Dialog, Popover, Toast, Tooltip |
| Charts | AreaChart, BarChart, ChartPanel, Heatmap, LineChart, Meter, PresenceMap, Progress, RadarChart, Sparkline, Stat, Summary, TopLists, from `@interspan/solid/charts` |
| Code colors | `highlight` from `@interspan/solid/highlight`, with `shiki` |
| Diagrams | `drawDiagram` from `@interspan/solid/diagram`, with `mermaid` |

Light and dark modes, a fixed size scale for product screens and a fluid one for marketing pages (`<Page fluid>`).

## Agent skill

The Interspan rules as one `SKILL.md`, for coding agents:

```
npx skills add respanai/interspan
```

## License

MIT. The fonts (Inter, Respan Mono, Roboto Mono) are under the SIL Open Font License.
