# Interspan

A design system for pages that last. React and SolidJS components, tokens and an agent skill, by Respan.

[Docs](https://interspan.respan.ai) · [Install](https://interspan.respan.ai/pages/install/) · [Components](https://interspan.respan.ai/pages/components/) · [Changelog](CHANGELOG.md) · MIT license

## Install

```
npm i interspan
```

```tsx
import "interspan/pages/style.css"; // once, in the root layout: tokens, fonts and every component

import { Page, Section, Text, Button } from "interspan/pages";
```

Next.js and Vite need no config. The defaults are the opinions: a Button is small and secondary, Text is body, a Stack is 24 apart. Set a prop only to say something else. React 19 or newer.

### SolidJS

The same components, props and stylesheet, from `interspan/solid` and `interspan/solid/charts`. Solid 1.9; SolidStart and vite-plugin-solid compile them with the app, so they render on the server and hydrate.

```tsx
import "interspan/pages/style.css";

import { Page, Section, Text, Button } from "interspan/solid";
import { LineChart } from "interspan/solid/charts";
```

Hooks take Solid's names and return accessors: `createMode()`, `createMono()`, `createCopy()`. Header and Page draw `search` and `actions` twice, in the row and in the phone menu, so write them inline. `npx interspan add` copies the React source only.

To change a component itself, copy its source into your project with `npx interspan add button`. `npx interspan list` shows every item.

## Components

Accordion, Button, Callout, Code, Command, Contents, Dialog, Field, Figure, Figures, Link, List, One-time code, Prose, Quote, Rows, Sidenote, Table, Tabs, Tooltip. Text, Layout, Kbd, Mode and Page install the same way.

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

To release, add the notes to `CHANGELOG.md`, set the same version in `packages/pages/package.json` and merge a pull request named `Release x.y.z`. The release workflow tags it and publishes the notes.

## License

The code is MIT, copyright Respan. The typefaces are under the SIL Open Font License 1.1: Respan Mono (a modified Roboto Mono), Inter and Roboto Mono. Each license travels beside its fonts.
