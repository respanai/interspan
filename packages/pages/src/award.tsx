import type { CSSProperties } from "react";
import { awardArt, type AwardArt } from "./award-art";
import { flag } from "./flag";
import { Anchor } from "./link";
import { awardLevel, pixelPaths, type AwardTier } from "./pixels";
import { say } from "./words";

/**
 * Something earned, as a pixel picture. Its color is its tier, which says how hard it is to earn. Without one it is its
 * level, which comes from how often it was earned: once, 5 times, 15 times. Not earned yet, it is a gray shape. Large with its name on a profile or a board, or the picture alone in a
 * line of words, after someone's name.
 */
export function Award(props: {
  /** What it is called, or who holds it. Read out where it is not shown. */
  name: string;
  /** The picture. */
  art: AwardArt;
  /** How many times it was earned, shown from 2 up. 0 is not yet. */
  count: number;
  /** small in a line of words, large with its name. */
  size?: "small" | "large";
  /** The name stands beside it. */
  showName?: boolean;
  /** What it is for, under the name. */
  description?: string;
  /** Where the name leads: the person who holds it. */
  href?: string;
} & (
  | {
      /** How hard it is to earn, which sets its color however often it was: common a dull brown, rare blue, epic purple over pink, legendary every color. */
      tier: AwardTier;
      progress?: never;
    }
  | {
      tier?: never;
      /** The level, and a square for each time the next one takes. */
      progress?: boolean;
    }
)) {
  const { level, goal, filled, top } = awardLevel(props.count);
  // Not earned yet has no color, whatever its tier.
  const tier = props.count > 0 ? props.tier : undefined;
  const name = <span className="interspan-award-name">{props.name}</span>;
  return (
    <span
      className="interspan-award interspan-pixels"
      data-size={props.size ?? "small"}
      data-level={tier ? undefined : level}
      data-tier={tier}
      role={props.showName ? undefined : "img"}
      aria-label={props.showName ? undefined : props.count > 1 ? `${props.name} ×${props.count}` : props.name}
    >
      <svg className="interspan-award-art" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
        {pixelPaths(awardArt[props.art], tier).map(({ shade, band, d }) => (
          <path key={d} data-shade={shade} data-band={band} d={d} />
        ))}
      </svg>
      {props.showName ? (
        <span className="interspan-award-text">
          <span className="interspan-award-title">
            {props.href ? <Anchor href={props.href}>{name}</Anchor> : name}
            {props.count > 1 ? <span className="interspan-award-count">×{props.count}</span> : null}
          </span>
          {props.description ? <span className="interspan-award-description">{props.description}</span> : null}
          {props.progress && !props.tier ? (
            <span className="interspan-award-progress">
              {level ? say("Level {level}", { level }) : say("Not yet")}
              <span className="interspan-award-steps" role="img" aria-label={top ? say("Top level") : say("{filled} of {goal}", { filled, goal })}>
                {Array.from({ length: goal }, (_, i) => (
                  <span key={i} data-filled={flag(i < filled)} />
                ))}
              </span>
            </span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}

export type NewAward = {
  /** What it is called. */
  name: string;
  art: AwardArt;
  /** How many times it was earned by now. */
  count: number;
  /** What it is for. */
  description?: string;
} & (
  | {
      /** How hard it is to earn, which sets its color. Levels are left out. */
      tier: AwardTier;
      was?: never;
    }
  | {
      tier?: never;
      /** How many times it was earned before. A level reached since then is said in place of the description. */
      was: number;
    }
);

const newsOf = ({ count, was, description }: NewAward) => {
  const { level } = awardLevel(count);
  return was && level > awardLevel(was).level ? say("Reached level {level}", { level }) : description;
};

/**
 * What was just earned, shown once in a Dialog that someone opened for it. Each arrives after the one before it and hops.
 * Asked for less motion, they fade in one by one.
 */
export function NewAwards(props: {
  /** Read out for the list. */
  label: string;
  /** What was earned, in the order it arrives. */
  items: NewAward[];
}) {
  return (
    <ul className="interspan-new-awards" aria-label={props.label}>
      {props.items.map((item, i) => (
        <li key={item.name} style={{ "--interspan-award-turn": i } as CSSProperties}>
          <Award name={item.name} art={item.art} count={item.count} description={newsOf(item)} size="large" showName {...(item.tier ? { tier: item.tier } : { progress: true })} />
        </li>
      ))}
    </ul>
  );
}
