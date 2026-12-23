# Interspan

An open source React design system by [Respan](https://respan.ai). One package, one stylesheet. Built from scratch, with no dependencies beyond React.

This is the React package. SolidJS has [its own](https://interspan.respan.ai/pages/install/), installed from each GitHub release.

[Docs](https://interspan.respan.ai) · [Components](https://interspan.respan.ai/pages/components/) · [Blocks](https://interspan.respan.ai/blocks/) · [Changelog](https://interspan.respan.ai/pages/changelog/) · [GitHub](https://github.com/respanai/interspan)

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
| Actions | Button, Menu, SplitButton, Link, LinkCard, CallToAction |
| Forms | Field, Select, Picker, Filters, Toolbar, ControlColumn, Checkbox, RadioGroup, Segmented, Slider, Switch, OneTimeCode, Writing, FileButton, Dropzone |
| Navigation | Page, Breadcrumb, Contents, Tabs, LinkRow, Pager, Command |
| Text | Text, Heading, Prose, List, Steps, Quote, Callout, Badge, Compare, Sidenote, Accordion, Clauses, Code, CodeGroup, Diagram |
| Data and media | ScrollArea, Table, Figures, Rows, Figure, Tiles, FileGrid |
| Overlays | Dialog, Tooltip |
| Charts | LineChart, AreaChart, BarChart, Sparkline, Stat, Meter, Progress, from `interspan/charts` |
| Code colors and diagrams | `highlight` from `interspan/highlight` (with `shiki`), `drawDiagram` from `interspan/diagram` (with `mermaid`), for CodeBlock, CodeGroup and Diagram. Both optional |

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

Optional. Run it in your build to fail where a stylesheet restyles a component: an Interspan class, an element a component draws, an Interspan variable, or a raw px, rem, color or duration. It also reads your components for a class that reaches into one. `--overrides` leaves your own raw values alone.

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
