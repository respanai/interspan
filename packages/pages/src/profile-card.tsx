"use client";
import type { ReactNode } from "react";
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
  tag?: ReactNode;
  /** What they do and where they are, a line each. */
  facts?: readonly string[];
  /** Ways to reach them, at its foot: plain Buttons that are a mark alone. */
  links?: ReactNode;
  /** Up to two small Buttons for where it leads, beside the picture. */
  actions?: ReactNode;
  /** More on them, a line or a small chart each. */
  children?: ReactNode;
}) {
  const { name, scene, facts } = props;
  return (
    <div className="interspan-profile-card" data-scene={scene ? "" : undefined}>
      {scene ? <ProfileBanner decoration={scene} /> : null}
      <div className="interspan-profile-card-body">
        <div className="interspan-profile-card-head">
          <Avatar name={name} src={props.src} size="profile" decoration={props.decoration} />
          {props.actions ? <div className="interspan-profile-card-actions">{props.actions}</div> : null}
        </div>
        <div className="interspan-profile-card-who">
          <p className="interspan-profile-card-name">
            <strong>{name}</strong>
            {props.tag}
          </p>
          {facts?.map((line) => <p key={line}>{line}</p>)}
        </div>
        {props.children}
        {props.links ? <div className="interspan-profile-card-links">{props.links}</div> : null}
      </div>
    </div>
  );
}
