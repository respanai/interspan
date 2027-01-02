# Interspan

A design system for pages that last. React and SolidJS components, tokens and an agent skill, by Respan.

[Docs](https://interspan.respan.ai), [Install](https://interspan.respan.ai/pages/install/), [Components](https://interspan.respan.ai/pages/components/), [Changelog](CHANGELOG.md), MIT license

## Install

```
npm i interspan
```

```tsx
import "interspan/pages/style.css"; // once, in the root layout: tokens, fonts and every component

import { Button, Page, Row, Section, Stack, Text } from "interspan/pages";
import { LineChart } from "interspan/charts";
```

React 19 or newer. Take out the stylesheet your starter came with: Vite's `index.css` centers the page and changes its headings. Defaults cover the common case: a Button is small and secondary, Text is body size, and a Stack leaves 24px between its children.

SolidJS 1.9 has the same components, props and stylesheet in its own package. It is not on npm yet: [Install](https://interspan.respan.ai/pages/install/) has the command, from the GitHub release. SolidStart renders the components on the server and hydrates them.

In SolidJS the hooks are Solid primitives that return accessors: `createMode()`, `createMono()`, `createCopy()`. Header and Page draw `search` and `actions` in the row and in the phone menu, and a Page with `header="side"` draws its brand in the sidebar too, so write them inline.

To change a component itself, copy its React source into your project with `npx interspan add button`. `npx interspan list` shows every item.

Strict styling is optional: `npx interspan lint` fails where a stylesheet restyles a component (an Interspan class, an element a component draws, an Interspan variable, a raw value) or a class reaches into one; `--overrides` leaves raw values alone. Respan's own apps run it in their build.

## Components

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

Each has a page with examples, props and source at [interspan.respan.ai/pages/components](https://interspan.respan.ai/pages/components/).

## Agent skill

The Interspan rules as one `SKILL.md`. Start a request with `/interspan`.

```
npx skills add respanai/interspan
```

For Claude Code alone:

```
mkdir -p .claude/skills/interspan && curl -fsSL https://interspan.respan.ai/skills/interspan/SKILL.md -o .claude/skills/interspan/SKILL.md
```

## Type

Inter for text. Respan Mono for code and numbers: Roboto Mono tuned to sit level with Inter. Download it from the [Type page](https://interspan.respan.ai/pages/type/), or use Roboto Mono with `data-mono="roboto"` on `html`. Both fonts are under the SIL Open Font License 1.1.

Each level's size is one token, `--interspan-text-<level>` (display, title, heading, lead, reading, body, small, label, overline, code), and the surface writes it: fixed on an app or docs page, following the window under `Page fluid`, smaller on a phone. Read sizes only from these tokens, so a surface is one mode, never both. With Tailwind 4, map its scale in `@theme inline` (inline, so each element reads its own surface's size):

```css
@theme inline {
  --text-xs: var(--interspan-text-label);
  --text-sm: var(--interspan-text-body);
  --text-lg: var(--interspan-text-heading);
  --text-2xl: var(--interspan-text-title);
  --text-3xl: var(--interspan-text-display);
}
```

## Develop

```
npm install
npm run dev       docs on localhost:3220
npm run check     build, lint, typecheck and measure
```

```
packages/pages
  dist/            what npm installs, built by scripts/build-package.ts
  registry.ts      what each component is made of
  registry.json    the same, generated, read by the CLI
  bin/interspan.mjs  npx interspan add
  src/tokens.ts    every value, written once
  src/tokens.css   generated from tokens.ts
  src/styles/      one stylesheet per component, tokens only
  src/*.tsx        one file per component
site/              the docs (Next.js, static export)
site/public/r      each item with its files, generated
scripts/           tokens, registry, value lint and measure
```

The build fails when:

1. A stylesheet holds a raw px, color or duration. Values live in `tokens.ts`.
2. A query width is not a breakpoint token.
3. A space, type size or control size in `tokens.ts` has no rule in `src/styles`.
4. A docs page uses `className` or `style`.
5. What the browser renders differs from the token. `measure.mjs` checks five widths.

A new component has the fewest props it can, takes no `className` or `style`, is styled with tokens only, is exported from `src/index.ts`, and gets a docs page and its measures.

## Versions

Semantic versions, one for the whole package. Before 1.0, a minor can break. Notes live in [CHANGELOG.md](CHANGELOG.md).

A pull request says what it changes in a file of its own in [.changes](.changes/README.md) and leaves the version and the changelog alone. Once it is merged, the release workflow gives everything waiting there the next version in a commit of its own, puts that on main once its checks pass, and publishes it. A merge in the meantime joins the same version.

## Commits

Every commit and pull request title reads `type(scope): subject`.

- Types: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert. `!` after the scope marks a break.
- Scope: the component or area in kebab case (`field`, `app-frame`, `tokens`, `site`).
- Subject: lowercase, says what changes, no period, the whole line at most 72 characters.
- Pull requests are squash-merged, so main has one commit per pull request, titled by the pull request.
- One author on every commit. No co-author, session or "generated with" trailers.

`scripts/check-commits.mjs` checks all of it on every pull request.

## License

The code is MIT, copyright Respan. The typefaces are under the SIL Open Font License 1.1: Respan Mono (a modified Roboto Mono), Inter and Roboto Mono. Each license travels beside its fonts.
