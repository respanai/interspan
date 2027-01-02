import { type ComponentProps, For, Show, type JSX } from "solid-js";
import { Avatar } from "./avatar";
import type { AvatarDecoration } from "./decoration-art";
import { Anchor } from "./link";
import { ProfileBanner } from "./profile-banner";

/** A number of theirs in the line under who they are. `note`: small after it, as what it is out of. `part`: how far along they are to the next, 0 to 1, drawn in ten squares. */
export type ProfileStat = { name: string; value: JSX.Element; note?: string; part?: number };
const SQUARES = Array.from({ length: 10 }, (_, i) => i);

/**
 * The head of a person's page, as a player's card is: their scene, their picture over its edge, and who they are right beside
 * it. Under both stand their numbers, in one line. It is the page's title, so the page has no Heading over it. Without a
 * scene it starts with the picture.
 */
export function ProfileHeader(props: {
  name: string;
  /** Their picture. Initials stand in where it is missing. */
  src?: string;
  /** What hangs on the picture. */
  decoration?: AvatarDecoration;
  /** Whether they are here, as a dot on the picture. A line of `facts` says it in words. */
  presence?: ComponentProps<typeof Avatar>["presence"];
  /** The scene over them. Left out, there is none. */
  scene?: AvatarDecoration;
  /** Right after the name: what to know before writing to them, as a Badge that says OOO. */
  tag?: JSX.Element;
  /** What they are called for now: an Award or more. */
  titles?: JSX.Element;
  /** What they do and where they are, a line each. */
  facts?: readonly string[];
  /** Their own words. */
  about?: JSX.Element;
  /** Ways to reach them, under that: a Row of Buttons. */
  links?: JSX.Element;
  /** Buttons for what the page is for. One primary at most, and what is seldom used in a Menu at the end. */
  actions?: JSX.Element;
  /** Up to four. */
  stats?: readonly ProfileStat[];
  /** Where the page was opened from: an arrow over all of it. */
  back?: { name: string; href: string };
}) {
  return (
    <div class="interspan-profile-header" data-scene={props.scene ? "" : undefined}>
      <Show when={props.back}>{(back) => <Anchor class="interspan-heading-back" href={back().href} aria-label={back().name}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3 2 8l5 5M2 8h12" /></svg></Anchor>}</Show>
      <Show when={props.scene}>{(scene) => <ProfileBanner decoration={scene()} />}</Show>
      <div class="interspan-profile-header-who">
        <Avatar name={props.name} src={props.src} size="profile" decoration={props.decoration} presence={props.presence} />
        <div class="interspan-profile-header-text">
          <div class="interspan-profile-header-name">
            <h1>{props.name}</h1>
            {props.tag}
          </div>
          <Show when={props.titles}>{(titles) => <div class="interspan-profile-header-titles">{titles()}</div>}</Show>
          <Show when={props.facts?.length}>
            <div class="interspan-profile-header-facts">
              <For each={props.facts}>{(line) => <p>{line}</p>}</For>
            </div>
          </Show>
          {props.links}
        </div>
        <Show when={props.actions}>{(actions) => <div class="interspan-profile-header-actions">{actions()}</div>}</Show>
      </div>
      <Show when={props.about}>{(about) => <div class="interspan-profile-header-about">{about()}</div>}</Show>
      <Show when={props.stats?.length}>
        <dl class="interspan-profile-header-stats">
          <For each={props.stats}>
            {(stat) => (
              <div>
                <dt>{stat.name}</dt>
                <dd>
                  {stat.value}
                  <Show when={stat.note}>
                    <small>{stat.note}</small>
                  </Show>
                </dd>
                <Show when={stat.part !== undefined}>
                  <dd class="interspan-profile-header-part" aria-hidden="true">
                    <For each={SQUARES}>{(i) => <i data-on={i < Math.floor((stat.part ?? 0) * SQUARES.length) ? "" : undefined} />}</For>
                  </dd>
                </Show>
              </div>
            )}
          </For>
        </dl>
      </Show>
    </div>
  );
}
