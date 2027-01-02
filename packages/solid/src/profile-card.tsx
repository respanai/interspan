import { For, Show, type JSX } from "solid-js";
import { Avatar } from "./avatar";
import type { AvatarDecoration } from "./decoration-art";
import { ProfileBanner } from "./profile-banner";

/**
 * A person in little, as a game shows a player: their scene, their picture over its edge, who they are, and what to do about
 * them. One width for everyone, and as low as it can be. It is the whole card of a PressCard. Without a scene it starts with the picture.
 */
export function ProfileCard(props: {
  name: string;
  /** Their picture. Initials stand in where it is missing. */
  src?: string;
  /** What hangs on the picture. */
  decoration?: AvatarDecoration;
  /** The scene over them. Left out, there is none. */
  scene?: AvatarDecoration;
  /** Right after the name: what to know before writing to them, as a Badge that says OOO. */
  tag?: JSX.Element;
  /** What they do and where they are, a line each. */
  facts?: readonly string[];
  /** Ways to reach them, at its foot: plain Buttons that are a mark alone. */
  links?: JSX.Element;
  /** Up to two small Buttons for where it leads, beside the picture. */
  actions?: JSX.Element;
  /** More on them, a line or a small chart each. */
  children?: JSX.Element;
}) {
  return (
    <div class="interspan-profile-card" data-scene={props.scene ? "" : undefined}>
      <Show when={props.scene}>{(scene) => <ProfileBanner decoration={scene()} />}</Show>
      <div class="interspan-profile-card-body">
        <div class="interspan-profile-card-head">
          <Avatar name={props.name} src={props.src} size="profile" decoration={props.decoration} />
          <Show when={props.actions}>{(actions) => <div class="interspan-profile-card-actions">{actions()}</div>}</Show>
        </div>
        <div class="interspan-profile-card-who">
          <p class="interspan-profile-card-name">
            <strong>{props.name}</strong>
            {props.tag}
          </p>
          <For each={props.facts}>{(line) => <p>{line}</p>}</For>
        </div>
        {props.children}
        <Show when={props.links}>{(links) => <div class="interspan-profile-card-links">{links()}</div>}</Show>
      </div>
    </div>
  );
}
