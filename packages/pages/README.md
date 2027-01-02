# Interspan

An open source React design system by [Respan](https://respan.ai). One package, one stylesheet. Built from scratch, with no dependencies beyond React.

This is the React package. SolidJS has [its own](https://interspan.respan.ai/pages/install/), installed from each GitHub release.

[Docs](https://interspan.respan.ai), [Components](https://interspan.respan.ai/pages/components/), [Blocks](https://interspan.respan.ai/blocks/), [Changelog](https://interspan.respan.ai/pages/changelog/), [GitHub](https://github.com/respanai/interspan)

## Install

```
npm i interspan
```

Import the stylesheet once, in your root layout. It carries the tokens, the fonts and every component. Take out the stylesheet your starter came with: Vite's `index.css` centers the page and changes its headings.

```tsx
import "interspan/pages/style.css";
```

## Use

```tsx
import { Button, Page, Row, Section, Stack, Text } from "interspan/pages";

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

React 19 or newer.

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
| Charts | AreaChart, BarChart, ChartPanel, Heatmap, LineChart, Meter, PresenceMap, Progress, RadarChart, Sparkline, Stat, Summary, TopLists, from `interspan/charts` |
| Code colors | `highlight` from `interspan/highlight`, with `shiki` |
| Diagrams | `drawDiagram` from `interspan/diagram`, with `mermaid` |

Light and dark modes, a fixed size scale for product screens and a fluid one for marketing pages (`<Page fluid>`).

## Copy the source

To change a part itself, copy its source into your project:

```
npx interspan add button
npx interspan add dashboard
npx interspan list
```

Blocks are whole screens (dashboard, settings, sign in, pricing, API reference) built only from Interspan parts.

## Strict styling

Optional. Run it in your build to fail where a stylesheet restyles a component: an Interspan class, an element a component draws, an Interspan variable, or a raw px, rem, color or duration. It also reads your components for a class that reaches into one. `--overrides` leaves your own raw values alone. `--words` also flags words joined by a dot or a bar in what people read, such as “Paid · 3 days ago”: use a comma or a line of its own.

```
npx interspan lint
```

## Agent skill

The Interspan rules as one `SKILL.md`, for coding agents:

```
npx skills add respanai/interspan
```

## License

MIT. The fonts (Inter, Respan Mono, Roboto Mono) are under the SIL Open Font License.
