"use client";
import type { ReactNode } from "react";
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
  by?: ReactNode;
  /** RecapParts, one under another. */
  children?: ReactNode;
}) {
  const { art, tier } = props.scene;
  return (
    <article className="interspan-recap">
      <div className="interspan-recap-scene" style={{ backgroundColor: `rgb(${(scenes[art].ground ?? palettes[tier].main[0]).join(" ")})` }}>
        <PixelCanvas className="interspan-recap-pixels" picture={scenes[art]} tier={tier} />
      </div>
      <header className="interspan-recap-head">
        <div className="interspan-recap-line">
          {props.by}
          <span className="interspan-recap-label">{props.label}</span>
        </div>
        <h2 className="interspan-recap-title">{props.title}</h2>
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
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="interspan-recap-part">
      {props.name ? <Heading size="heading" as="h3" title={props.name} actions={props.aside} /> : null}
      {props.children}
    </section>
  );
}

export type RecapFigure = {
  /** What is counted: "Messages". */
  name: string;
  /** What it counts, before the name. */
  icon?: ReactNode;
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
    <dl className="interspan-recap-figures">
      {props.items.map(({ name, icon, tone, value, against, format = "count", diff }) => {
        const most = Math.max(value, against ?? 0);
        const at = (n: number) => `${most > 0 ? (n / most) * 100 : 0}%`;
        return (
          <div key={name}>
            <dt data-tone={tone}>{icon}{name}</dt>
            <dd>
              <span className="interspan-recap-value">{compact(value, format)}</span>
              {props.against && against !== undefined ? (
                <span className="interspan-recap-track" aria-hidden="true">
                  <span className="interspan-recap-fill" style={{ inlineSize: at(value) }} />
                  <span className="interspan-recap-mark" style={{ insetInlineStart: at(against) }} />
                </span>
              ) : null}
              <span className="interspan-recap-note">
                {props.against && against !== undefined ? <span>{`${props.against} ${compact(against, format)}`}</span> : null}
                {diff ? <span className="interspan-recap-diff"><ins>{`+${compact(diff.added, "count")}`}</ins><del>{`−${compact(diff.removed, "count")}`}</del></span> : null}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export type RecapItem = {
  id: string;
  /** What kind of thing it is and how it stands: a pull request's mark. */
  icon: ReactNode;
  /** Colors the mark by how it stands. */
  tone?: StatusTone;
  title: string;
  /** Where it is from, under the title: "ade #641". */
  detail?: string;
  /** How it stands in a word, at the end of that line, in the tone: "Failing". */
  state?: string;
  /** Whose it is, at the end: an Avatar. */
  by?: ReactNode;
  href: string;
};

/** What was made, one under another, each a link: its mark in the color of how it stands, then its title on two lines at most. */
export function RecapList(props: {
  /** Read out for the list. */
  label: string;
  items: readonly RecapItem[];
}) {
  return (
    <ul className="interspan-recap-list" aria-label={props.label}>
      {props.items.map(({ id, icon, tone, title, detail, state, by, href }) => (
        <li key={id}>
          <a href={href} data-tone={tone}>
            <span className="interspan-recap-list-mark" aria-hidden="true">{icon}</span>
            <span className="interspan-recap-list-words">
              <span className="interspan-recap-list-title">{title}</span>
              {detail || state ? <span className="interspan-recap-list-detail">{detail}{state ? <b>{state}</b> : null}</span> : null}
            </span>
            {by}
          </a>
        </li>
      ))}
    </ul>
  );
}
