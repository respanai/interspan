import { For, Show, type JSX } from "solid-js";
import type { StatusTone } from "./badge";
import { compact, type ChartFormat } from "./chart-format";
import type { AvatarDecoration } from "./decoration-art";
import { Heading } from "./heading";
import { PixelCanvas } from "./pixel-canvas";
import { palettes } from "./pixel-grid";
import { scenes } from "./pixel-scene";

/**
 * How a day, a week or a month went, on one card that is read in seconds: a pixel scene, the one thing worth saying, then a
 * few RecapParts. It is as wide as a phone and stands in the middle of a wider page. The scene moves for five seconds as it
 * comes into view, then while it is pointed at.
 */
export function Recap(props: {
  /** What it is about: "Friday, Jan 1". */
  label: string;
  /** The one thing worth saying, as a sentence: "You merged 5 pull requests, your most in two weeks." */
  title: string;
  /** Its art sets the scene, and its tier the colors of those that have none of their own. The better the news, the higher the tier. */
  scene: AvatarDecoration;
  /** Whose it is, before the label: an Avatar. */
  by?: JSX.Element;
  /** RecapParts, one under another. */
  children?: JSX.Element;
}) {
  const art = () => props.scene.art;
  const tier = () => props.scene.tier;
  return (
    <article class="interspan-recap">
      <div class="interspan-recap-scene" style={{ "background-color": `rgb(${(scenes[art()].ground ?? palettes[tier()].main[0]).join(" ")})` }}>
        <PixelCanvas class="interspan-recap-pixels" picture={scenes[art()]} tier={tier()} />
      </div>
      <header class="interspan-recap-head">
        <div class="interspan-recap-line">
          {props.by}
          <span class="interspan-recap-label">{props.label}</span>
        </div>
        <h2 class="interspan-recap-title">{props.title}</h2>
      </header>
      {props.children}
    </article>
  );
}

/** One thing a Recap tells: a chart, a list, what was earned. Parts are set off by a hairline. */
export function RecapPart(props: {
  /** What it is, in a few words. Left out where the part says so itself. */
  name?: string;
  /** What belongs to the name, at the end of its line: a count, a Picker. */
  aside?: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <section class="interspan-recap-part">
      <Show when={props.name}>{(name) => <Heading size="heading" as="h3" title={name()} actions={props.aside} />}</Show>
      {props.children}
    </section>
  );
}

export type RecapFigure = {
  /** What is counted: "Messages". */
  name: string;
  /** What it counts, before the name. */
  icon?: JSX.Element;
  /** Colors the icon by what it means, as merged is green. */
  tone?: StatusTone;
  value: number;
  /** The same measure of whoever it is set against. Left out, there is no bar. */
  against?: number;
  format?: ChartFormat;
  /** Lines changed: how many of them are new, and how many gone. */
  diff?: { added: number; removed: number };
};

/**
 * Two to four big numbers, each over a bar: how far it goes, and a tick where the other one stands. The longer of the two
 * fills the bar, so each is read by itself whatever it counts.
 */
export function RecapFigures(props: {
  /** Whom they are set against, before each of their numbers: "Typical". Left out, there are no bars. */
  against?: string;
  items: readonly RecapFigure[];
}) {
  return (
    <dl class="interspan-recap-figures">
      <For each={props.items}>
        {(item) => {
          const format = () => item.format ?? "count";
          const other = () => (props.against && item.against !== undefined ? { name: props.against, value: item.against } : undefined);
          const at = (n: number) => {
            const most = Math.max(item.value, item.against ?? 0);
            return `${most > 0 ? (n / most) * 100 : 0}%`;
          };
          return (
            <div>
              <dt data-tone={item.tone}>{item.icon}{item.name}</dt>
              <dd>
                <span class="interspan-recap-value">{compact(item.value, format())}</span>
                <Show when={other()}>
                  {(it) => (
                    <span class="interspan-recap-track" aria-hidden="true">
                      <span class="interspan-recap-fill" style={{ "inline-size": at(item.value) }} />
                      <span class="interspan-recap-mark" style={{ "inset-inline-start": at(it().value) }} />
                    </span>
                  )}
                </Show>
                <span class="interspan-recap-note">
                  <Show when={other()}>{(it) => <span>{`${it().name} ${compact(it().value, format())}`}</span>}</Show>
                  <Show when={item.diff}>
                    {(diff) => <span class="interspan-recap-diff"><ins>{`+${compact(diff().added, "count")}`}</ins><del>{`−${compact(diff().removed, "count")}`}</del></span>}
                  </Show>
                </span>
              </dd>
            </div>
          );
        }}
      </For>
    </dl>
  );
}

export type RecapItem = {
  id: string;
  /** What kind of thing it is and how it stands: a pull request's mark. */
  icon: JSX.Element;
  /** Colors the mark by how it stands. */
  tone?: StatusTone;
  title: string;
  /** Where it is from, under the title: "ade #641". */
  detail?: string;
  /** How it stands in a word, at the end of that line, in the tone: "Failing". */
  state?: string;
  /** Whose it is, at the end: an Avatar. */
  by?: JSX.Element;
  href: string;
};

/** What was made, one under another, each a link: its mark in the color of how it stands, then its title on two lines at most. */
export function RecapList(props: {
  /** Read out for the list. */
  label: string;
  items: readonly RecapItem[];
}) {
  return (
    <ul class="interspan-recap-list" aria-label={props.label}>
      <For each={props.items}>
        {(item) => (
          <li>
            <a href={item.href} data-tone={item.tone}>
              <span class="interspan-recap-list-mark" aria-hidden="true">{item.icon}</span>
              <span class="interspan-recap-list-words">
                <span class="interspan-recap-list-title">{item.title}</span>
                <Show when={item.detail || item.state}>
                  <span class="interspan-recap-list-detail">{item.detail}<Show when={item.state}><b>{item.state}</b></Show></span>
                </Show>
              </span>
              {item.by}
            </a>
          </li>
        )}
      </For>
    </ul>
  );
}
