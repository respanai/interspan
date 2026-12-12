# Respan Design

Two design systems, kept apart on purpose.

| System | For | Package | Status |
| --- | --- | --- | --- |
| Paper | Pages: home, research, models, blog, company | `@respan/paper` | First components |
| Ink | The product: platform and console | `@respan/ink` | Not started |

`site/` is the documentation. It is built from Paper components and nothing else.

## Layout

```
packages/paper/src
  tokens.ts     every value, written once
  tokens.css    generated from tokens.ts (do not edit)
  paper.css     component styles, tokens only
  *.tsx         components
site/           the docs (Next.js, static export)
scripts/
  build-tokens.ts   tokens.ts -> tokens.css
  lint-values.mjs   fails on a value written outside tokens.ts
  measure.mjs       measures the built site in a browser against the tokens
```

## Commands

```
npm install
npm run dev       docs on localhost:3220
npm run check     build, lint, typecheck and measure
```

## Rules the build enforces

1. A stylesheet holds no raw px, color or duration. Add the value to `tokens.ts` and use its variable.
2. A query width is a breakpoint token.
3. Every space, type size and control size in `tokens.ts` has its rule in `paper.css`.
4. A docs page uses components only: no `className`, no `style`.
5. What the browser renders equals the token. `measure.mjs` checks sizes, spacing and alignment at five widths.

## Adding a component

1. Give it the fewest props it can have. Options are unions of token names, never free strings or numbers.
2. It takes no `className` and no `style`. A component owns its size.
3. Style it in `paper.css` under a `.paper-<name>` class, with tokens only.
4. Export it from `src/index.ts`, give it a page in `site/app/paper/`, and add its measures to `measure.mjs`.
