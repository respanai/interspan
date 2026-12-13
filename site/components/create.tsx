"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Button, CodeBlock, Row, Segmented, Stack, Text } from "interspan/pages";
import type { CreateTokens } from "./create-tokens";
import Actions from "@/pieces/actions";
import Budget from "@/pieces/budget";
import Evals from "@/pieces/evals";
import Filters from "@/pieces/filters";
import Models from "@/pieces/models";
import Notices from "@/pieces/notices";
import SignIn from "@/pieces/sign-in";
import Tokens from "@/pieces/tokens";
import Usage from "@/pieces/usage";

const BRANDS = ["ink", "blue", "indigo", "violet", "teal"] as const;
const GRAYS = ["warm", "neutral", "cool"] as const;
const SCALES = ["compact", "default", "roomy"] as const;
const MODES = ["light", "dark"] as const;
type Brand = (typeof BRANDS)[number];
type Gray = (typeof GRAYS)[number];
type Scale = (typeof SCALES)[number];
type ModeName = (typeof MODES)[number];
type Choice = { brand: Brand; gray: Gray; scale: Scale; mode: ModeName };

const DEFAULT: Choice = { brand: "ink", gray: "warm", scale: "default", mode: "light" };

/**
 * The fill of the one primary action, the checked box, the chosen tab and the focus ring. Never red, orange, green or yellow:
 * those mean an error, a warning, a good outcome. Each is dark enough for white words in light (4.5:1 or more) and light
 * enough for dark words in dark.
 */
const FILL: Record<Exclude<Brand, "ink">, { l: number; c: number; h: number }> = {
  blue: { l: 0.52, c: 0.17, h: 258 },
  indigo: { l: 0.47, c: 0.18, h: 278 },
  violet: { l: 0.5, c: 0.19, h: 302 },
  teal: { l: 0.5, c: 0.09, h: 195 },
};
const UNIT: Record<Scale, number> = { compact: 7, default: 8, roomy: 9 };
/** Colors that carry a meaning keep it whatever the brand and the grays are. */
const MEANING = new Set(["error", "error-hover", "error-pressed", "warning", "success"]);
const COOL_HUE = 255;

const NAMES: Record<string, string> = { ink: "Ink", blue: "Blue", indigo: "Indigo", violet: "Violet", teal: "Teal", warm: "Warm", neutral: "Neutral", cool: "Cool", compact: "Compact", default: "Default", roomy: "Roomy", light: "Light", dark: "Dark" };
const options = (values: readonly string[]) => values.map((value) => ({ value, label: NAMES[value] ?? value }));

const round = (n: number) => Math.round(n * 1000) / 1000;
const oklch = (l: number, c: number, h: number) => `oklch(${round(l)} ${round(c)} ${h})`;

/** A gray in the chosen tone: warm is Interspan's own faint warmth, neutral has none, cool leans blue by as much. */
function inTone(value: string, gray: Gray) {
  const m = /^oklch\(([\d.]+) ([\d.]+) 90( \/ [\d.]+)?\)$/.exec(value);
  if (!m || gray === "warm" || Number(m[2]) === 0) return value;
  const [l, c, alpha = ""] = [m[1] as string, Number(m[2]), m[3]];
  return gray === "neutral" ? `oklch(${l} 0 90${alpha})` : `oklch(${l} ${round(c * 1.5)} ${COOL_HUE}${alpha})`;
}

/** The colors that differ from Interspan's in one mode. */
function colorsFor(base: Record<string, string>, mode: ModeName, choice: Choice) {
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(base)) {
    if (MEANING.has(name)) continue;
    const next = inTone(value, choice.gray);
    if (next !== value) out[name] = next;
  }
  if (choice.brand !== "ink") {
    const f = FILL[choice.brand];
    const [l, c, step] = mode === "light" ? [f.l, f.c, 0.06] : [0.72, f.c * 0.9, -0.06];
    out["bg-inverse"] = oklch(l, c, f.h);
    out["bg-inverse-hover"] = oklch(l + step, c, f.h);
    out["bg-inverse-pressed"] = oklch(l + step / 2, c, f.h);
    out.focus = oklch(l, c, f.h);
    if (mode === "dark") out["text-inverse"] = out.bg ?? (base.bg as string);
  }
  return out;
}

const declare = (vars: Record<string, string>, prefix = "--interspan-color-") => Object.entries(vars).map(([k, v]) => `  ${prefix}${k}: ${v};`);

function cssFor(tokens: CreateTokens, choice: Choice) {
  const light = colorsFor(tokens.light, "light", choice);
  const dark = colorsFor(tokens.dark, "dark", choice);
  const unit = choice.scale === "default" ? [] : [`  --interspan-unit: ${UNIT[choice.scale]}px;`];
  const blocks: string[] = [];
  if (unit.length) blocks.push([":root {", ...unit, "}"].join("\n"));
  if (Object.keys(light).length) blocks.push([':root,\n.interspan[data-mode="light"] {', ...declare(light), "}"].join("\n"));
  if (Object.keys(dark).length) blocks.push(['.interspan[data-mode="dark"],\n:root[data-mode="dark"] .interspan:not([data-mode]) {', ...declare(dark), "}"].join("\n"));
  if (dark.bg) blocks.push(`:root[data-mode="dark"] {\n  background: ${dark.bg};\n}`);
  if (!blocks.length) return `/* Interspan as it ships: nothing to add. */\nimport "interspan/pages/style.css";`;
  return `/* After interspan/pages/style.css */\n${blocks.join("\n")}`;
}

/** The preview takes the theme in its own style, so the page around it keeps Interspan's. */
function previewStyle(tokens: CreateTokens, choice: Choice): CSSProperties {
  const style: Record<string, string> = {};
  for (const [k, v] of Object.entries(colorsFor(choice.mode === "light" ? tokens.light : tokens.dark, choice.mode, choice))) style[`--interspan-color-${k}`] = v;
  if (choice.scale !== "default") {
    style["--interspan-unit"] = `${UNIT[choice.scale]}px`;
    Object.assign(style, tokens.unit);
  }
  return style as CSSProperties;
}

function read(): Choice {
  const q = new URLSearchParams(location.search);
  const pick = <T extends string>(key: string, values: readonly T[], fallback: T) => (values.find((v) => v === q.get(key)) ?? fallback);
  return { brand: pick("brand", BRANDS, DEFAULT.brand), gray: pick("gray", GRAYS, DEFAULT.gray), scale: pick("scale", SCALES, DEFAULT.scale), mode: pick("mode", MODES, DEFAULT.mode) };
}

const query = (choice: Choice) => {
  const q = new URLSearchParams();
  for (const key of ["brand", "gray", "scale", "mode"] as const) if (choice[key] !== DEFAULT[key]) q.set(key, choice[key]);
  const s = q.toString();
  return s ? `?${s}` : "";
};

const any = <T,>(values: readonly T[]) => values[Math.floor(Math.random() * values.length)] as T;

/** Few knobs, each one changing every part at once: the brand fill, the tone of the grays, the scale and the mode. */
export function Create(props: { tokens: CreateTokens }) {
  const [choice, setChoice] = useState<Choice>(DEFAULT);
  const [origin, setOrigin] = useState("");
  // The choice lives in the address, so a link opens the same theme. Read once the page is in a browser.
  useEffect(() => {
    setChoice(read());
    setOrigin(`${location.origin}${location.pathname}`);
  }, []);
  useEffect(() => {
    if (origin) history.replaceState(null, "", `${location.pathname}${query(choice)}`);
  }, [choice, origin]);
  const set = (part: Partial<Choice>) => setChoice((c) => ({ ...c, ...part }));
  const css = useMemo(() => cssFor(props.tokens, choice), [props.tokens, choice]);
  const style = useMemo(() => previewStyle(props.tokens, choice), [props.tokens, choice]);

  const knob = (name: string, values: readonly string[], key: keyof Choice) => (
    <Stack gap={8}>
      <Text as="div" size="label" tone="secondary">
        {name}
      </Text>
      <Segmented label={name} options={options(values)} value={choice[key]} onChange={(v) => set({ [key]: v } as Partial<Choice>)} />
    </Stack>
  );

  return (
    <div className="create">
      <div className="create-knobs">
        {knob("Brand", BRANDS, "brand")}
        {knob("Grays", GRAYS, "gray")}
        {knob("Scale", SCALES, "scale")}
        {knob("Mode", MODES, "mode")}
        <Row>
          <Button onClick={() => setChoice({ brand: any(BRANDS), gray: any(GRAYS), scale: any(SCALES), mode: any(MODES) })}>Shuffle</Button>
        </Row>
      </div>
      <div className="create-preview interspan" data-mode={choice.mode} style={style}>
        <div className="wall">
          {[Usage, SignIn, Models, Notices, Budget, Actions, Evals, Filters, Tokens].map((Piece, i) => (
            <div key={i} className="wall-cell">
              <div className="wall-piece">
                <div className="wall-pad">
                  <Piece beat={0} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <Stack gap={16} as="section">
        <Row gap={16} align="baseline" spread>
          <Text as="h2" size="heading">
            Your theme
          </Text>
          <Button copy={`${origin}${query(choice)}`}>Copy link</Button>
        </Row>
        <CodeBlock title="theme.css" code={css} />
      </Stack>
    </div>
  );
}
