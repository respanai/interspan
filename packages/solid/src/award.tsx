import { For, Show } from "solid-js";
import { Avatar } from "./avatar";
import { awardArt, type AwardArt } from "./award-art";
import { flag } from "./flag";
import { honorArt, honorPath, type HonorArt } from "./honor-art";
import { Anchor } from "./link";
import { awardLevel, pixelPaths, type AwardTier } from "./pixels";
import { say } from "./words";

/**
 * Something earned, as a pixel picture. Its color is its tier, which says how hard it is to earn. Without one it is its
 * level, which comes from how often it was earned: once, 5 times, 15 times. Not earned yet, it is a gray shape. Large with its name on a profile or a board, or the picture alone in a
 * line of words, after someone's name. An honor, for the very few, is a plate that always says its name.
 */
export function Award(props: {
  /** What it is called, or who holds it. Read out where it is not shown. */
  name: string;
  /** How many times it was earned, shown from 2 up without `progress`. 0 is not yet. */
  count: number;
  /** small in a line of words, large with its name. */
  size?: "small" | "large";
  /** What it is for, under the name. */
  description?: string;
  /** Where the name leads: the person who holds it. */
  href?: string;
  /** Large with its name: who holds it, by their picture before the name. Initials stand in where `src` is missing. */
  avatar?: { src?: string };
  /** Large with its name: the level, and a square for each time the next one takes, in place of how many times. For what is earned once and then only grows. */
  progress?: boolean;
} & (
  | {
      /** The very few: a plate with its name on it at any size. */
      tier: "honor";
      /** The picture, one of the honors' own. */
      art: HonorArt;
      showName?: true;
      showCount?: never;
    }
  | {
      /** How hard it is to earn, which sets its color however often it was: common a dull brown, rare blue, epic purple over pink, legendary bands of pink, purple and teal. */
      tier: AwardTier;
      /** The picture. */
      art: AwardArt;
      /** The name stands beside it. */
      showName?: boolean;
      /** The picture alone: how many right after it, as one thing that never parts over two lines. A streak's flame and its days. */
      showCount?: boolean;
    }
  | {
      tier?: never;
      art: AwardArt;
      showName?: boolean;
      showCount?: boolean;
    }
)) {
  const at = () => awardLevel(props.count);
  // Not earned yet has no color, whatever its tier.
  const tier = () => (props.count > 0 && props.tier !== "honor" ? props.tier : undefined);
  const art = () => props.art as AwardArt;
  return (
    <Show
      when={props.tier === "honor" && props}
      fallback={
        <span
          class="interspan-award interspan-pixels"
          data-size={props.size ?? "small"}
          data-level={tier() ? undefined : at().level}
          data-tier={tier()}
          role={props.showName ? undefined : "img"}
          aria-label={props.showName ? undefined : props.count > 1 ? `${props.name} ×${props.count}` : props.name}
        >
          <svg class="interspan-award-art" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
            <For each={pixelPaths(awardArt[art()], tier())}>{({ shade, band, d }) => <path data-shade={shade} data-band={band} d={d} />}</For>
          </svg>
          <Show when={props.showName}>
            <span class="interspan-award-text">
              <Title name={props.name} count={props.progress ? 1 : props.count} href={props.href} avatar={props.avatar} />
              <Show when={props.description}>
                <span class="interspan-award-description">{props.description}</span>
              </Show>
              <Show when={props.progress}>
                <Progress count={props.count} />
              </Show>
            </span>
          </Show>
          <Show when={props.showCount && !props.showName}>
            <span class="interspan-award-beside" aria-hidden="true">{props.count}</span>
          </Show>
        </span>
      }
    >
      {(honor) => <Honor {...honor()} />}
    </Show>
  );
}

/** The level, and a square for each time the next one takes. */
function Progress(props: { count: number }) {
  const at = () => awardLevel(props.count);
  return (
    <span class="interspan-award-progress">
      {at().level ? say("Level {level}", { level: at().level }) : say("Not yet")}
      <span class="interspan-award-steps" role="img" aria-label={at().top ? say("Top level") : say("{filled} of {goal}", { filled: at().filled, goal: at().goal })}>
        <For each={Array.from({ length: at().goal }, (_, i) => i)}>{(i) => <span data-filled={flag(i < at().filled)} />}</For>
      </span>
    </span>
  );
}

/** The name, where it leads, and how many times from 2 up. */
function Title(props: { name: string; count: number; href?: string; avatar?: { src?: string } }) {
  const name = () => <span class="interspan-award-name">{props.name}</span>;
  return (
    <span class="interspan-award-title">
      <Show when={props.avatar}>{(avatar) => <Avatar name={props.name} src={avatar().src} />}</Show>
      <Show when={props.href} fallback={name()}>
        {(href) => <Anchor href={href()}>{name()}</Anchor>}
      </Show>
      <Show when={props.count > 1}>
        <span class="interspan-award-count">×{props.count}</span>
      </Show>
    </span>
  );
}

function Honor(props: { name: string; art: HonorArt; count: number; size?: "small" | "large"; description?: string; href?: string; progress?: boolean }) {
  return (
    <span class="interspan-award" data-size={props.size ?? "small"} data-tier="honor" data-level={props.count > 0 ? undefined : 0}>
      <span class="interspan-award-plate">
        <svg class="interspan-award-emblem" viewBox={`0 0 ${honorArt[props.art][0]!.length} 14`} shape-rendering="crispEdges" aria-hidden="true">
          <path d={honorPath(props.art)} />
        </svg>
        <Title name={props.name} count={props.progress ? 1 : props.count} href={props.href} />
      </span>
      <Show when={props.size === "large" && props.description}>
        <span class="interspan-award-description">{props.description}</span>
      </Show>
      <Show when={props.size === "large" && props.progress}>
        <Progress count={props.count} />
      </Show>
    </span>
  );
}

export type NewAward = {
  /** What it is called. */
  name: string;
  /** How many times it was earned by now. */
  count: number;
  /** What it is for. */
  description?: string;
} & (
  | {
      /** The very few: a plate with its name on it. */
      tier: "honor";
      art: HonorArt;
      was?: never;
    }
  | {
      /** How hard it is to earn, which sets its color. Levels are left out. */
      tier: AwardTier;
      art: AwardArt;
      was?: never;
    }
  | {
      tier?: never;
      art: AwardArt;
      /** How many times it was earned before. A level reached since then is said in place of the description. */
      was: number;
    }
);

const newsOf = ({ count, was, description }: NewAward) => {
  const { level } = awardLevel(count);
  return was && level > awardLevel(was).level ? say("Reached level {level}", { level }) : description;
};

const kindOf = (item: NewAward) =>
  item.tier === "honor" ? { tier: item.tier, art: item.art } : item.tier ? { tier: item.tier, art: item.art, showName: true } : { art: item.art, showName: true, progress: true };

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
    <ul class="interspan-new-awards" aria-label={props.label}>
      <For each={props.items}>
        {(item, i) => (
          <li style={{ "--interspan-award-turn": i() }}>
            <Award name={item.name} count={item.count} description={newsOf(item)} size="large" {...kindOf(item)} />
          </li>
        )}
      </For>
    </ul>
  );
}
