"use client";
import type { ReactNode } from "react";
import { Button, CodeBlock, MonoSwitch, Stack, Text, useMono, type MonoName } from "interspan/pages";
import { site } from "interspan/pages/registry";

const WEIGHTS = [
  [400, "Regular"],
  [500, "Medium"],
  [600, "Semibold"],
  [700, "Bold"],
] as const;
const SET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789 {}[]()<>=+-*/%&@#$";

/** A typeface: its name, a large sample, its character set, its weights and where to get it. */
export function Typeface(props: { name: ReactNode; family: "sans" | "mono"; download: { label: string; href: string }; children?: ReactNode }) {
  return (
    <div className="typeface" data-family={props.family}>
      <div className="typeface-head">
        <Text size="heading">{props.name}</Text>
        <Button size="small" variant="secondary" href={props.download.href}>
          {props.download.label}
        </Button>
      </div>
      <div className="typeface-sample">Aa 0123</div>
      <div className="typeface-set">{SET}</div>
      <div className="typeface-weights">
        {WEIGHTS.map(([w, n]) => (
          <Stack key={w} gap={8}>
            <div className="typeface-weight" data-weight={w}>
              {props.family === "mono" ? "req_8f2a" : "Hamburg"}
            </div>
            <Text size="label" tone="soft">
              {`${w} ${n}`}
            </Text>
          </Stack>
        ))}
      </div>
      {props.children}
    </div>
  );
}

/** Inter and Respan Mono on one line at one size: heights and baseline match. */
export function Pairing() {
  return (
    <div className="typeface-pair">
      Request <span data-family="mono">req_8f2a1c</span> took <span data-family="mono">1,284</span> ms
    </div>
  );
}

// What each mono takes: where to get it, and how a project turns it on.
const MONO: Record<MonoName, { download: { label: string; href: string }; setup: string }> = {
  respan: {
    download: { label: "Download", href: "/fonts/RespanMono.zip" },
    setup: `mkdir -p public/fonts\nunzip -j RespanMono.zip "*/web/*" -d public/fonts/respan-mono`,
  },
  roboto: {
    download: { label: "Google Fonts", href: "https://fonts.google.com/specimen/Roboto+Mono" },
    setup: `npx shadcn@latest add ${site}/r/roboto-mono.json\n\n<html data-mono="roboto">`,
  },
};

/** The mono typeface, named by the switch between Respan Mono and Roboto Mono. Every mono sample on the page follows it. */
export function MonoTypeface() {
  const current = MONO[useMono() ?? "respan"];
  return (
    <Typeface name={<MonoSwitch />} family="mono" download={current.download}>
      <CodeBlock code={current.setup} />
    </Typeface>
  );
}
