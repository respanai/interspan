# Interspan

Interspan for SolidJS: an open source design system by [Respan](https://respan.ai). One install, one stylesheet, opinionated defaults. Built from scratch, with no dependencies beyond SolidJS.

[Docs](https://interspan.respan.ai) · [Components](https://interspan.respan.ai/pages/components/) · [Blocks](https://interspan.respan.ai/blocks/) · [Changelog](https://interspan.respan.ai/pages/changelog/) · [GitHub](https://github.com/respanai/interspan)

## Install

```
npm i @interspan/solid
```

Import the stylesheet once, in your root layout. It carries the tokens, the fonts and every component.

```tsx
import "@interspan/solid/style.css";
```

## Use

```tsx
import { Page, Section, Text, Button } from "@interspan/solid";

export default function Home() {
  return (
    <Page brand={{ logo: "Acme", href: "/", label: "Acme" }} home="/">
      <Section>
        <Text as="h1" size="display">Hello</Text>
        <Button variant="primary">Start</Button>
      </Section>
    </Page>
  );
}
```

SolidJS 1.9. SolidStart and vite-plugin-solid compile the components with the app, so they render on the server and hydrate; other bundlers get them compiled for the browser. Hooks are Solid primitives that return accessors: `createMode()`, `createMono()`, `createCopy()`. Header and Page draw `search` and `actions` in the row and in the phone menu, and a Page with `header="side"` draws its brand in the sidebar too, so write them inline. For React, install [@interspan/react](https://www.npmjs.com/package/@interspan/react).

The defaults are the opinions. A Button is small and secondary, Text is body, a Stack is 24 apart. Set a prop only to say something else.

## What is in it

| Group | Parts |
| --- | --- |
| Actions | Button, Menu, SplitButton, Link, LinkCard, CallToAction |
| Forms | Field, Select, Picker, Checkbox, RadioGroup, Segmented, Slider, Switch, OneTimeCode, Writing, FileButton, Dropzone |
| Navigation | Page, Breadcrumb, Contents, Tabs, LinkRow, Pager, Command |
| Text | Text, Heading, Prose, List, Steps, Quote, Callout, Badge, Compare, Sidenote, Accordion, Clauses, Code, CodeGroup, Diagram |
| Data and media | ScrollArea, Table, Figures, Rows, Figure, Tiles, FileGrid |
| Overlays | Dialog, Tooltip |
| Charts | LineChart, AreaChart, BarChart, Sparkline, Stat, Meter, Progress, from `@interspan/solid/charts` |
| Code colors and diagrams | `highlight` from `@interspan/solid/highlight` (with `shiki`), `drawDiagram` from `@interspan/solid/diagram` (with `mermaid`), for CodeBlock, CodeGroup and Diagram. Both optional |

Light and dark modes, a fixed size scale for product screens and a fluid one for marketing pages (`<Page fluid>`).

## Agent skill

The Interspan rules as one `SKILL.md`, for coding agents:

```
npx skills add respanai/interspan
```

## License

MIT. The fonts (Inter, Respan Mono, Roboto Mono) are under the SIL Open Font License.
