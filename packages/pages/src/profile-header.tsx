"use client";
import type { ComponentProps, ReactNode } from "react";
import { Avatar } from "./avatar";
import type { AvatarDecoration } from "./decoration-art";
import { Anchor } from "./link";
import { ProfileBanner } from "./profile-banner";

/** A number of theirs in the line under who they are. `note`: small after it, as what it is out of. `part`: how far along they are to the next, 0 to 1, drawn in ten squares. */
export type ProfileStat = { name: string; value: ReactNode; note?: string; part?: number };
const SQUARES = 10;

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
  tag?: ReactNode;
  /** What they are called for now: an Award or more. */
  titles?: ReactNode;
  /** What they do and where they are, a line each. */
  facts?: readonly string[];
  /** Their own words. */
  about?: ReactNode;
  /** Ways to reach them, under that: a Row of Buttons. */
  links?: ReactNode;
  /** Buttons for what the page is for. One primary at most, and what is seldom used in a Menu at the end. */
  actions?: ReactNode;
  /** Up to four. */
  stats?: readonly ProfileStat[];
  /** Where the page was opened from: an arrow over all of it. */
  back?: { name: string; href: string };
}) {
  const { name, scene, stats = [] } = props;
  return (
    <div className="interspan-profile-header" data-scene={scene ? "" : undefined}>
      {props.back ? <Anchor className="interspan-heading-back" href={props.back.href} aria-label={props.back.name}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 3 2 8l5 5M2 8h12" /></svg></Anchor> : null}
      {scene ? <ProfileBanner decoration={scene} /> : null}
      <div className="interspan-profile-header-who">
        <Avatar name={name} src={props.src} size="profile" decoration={props.decoration} presence={props.presence} />
        <div className="interspan-profile-header-text">
          <div className="interspan-profile-header-name">
            <h1>{name}</h1>
            {props.tag}
          </div>
          {props.titles ? <div className="interspan-profile-header-titles">{props.titles}</div> : null}
          {props.facts?.length ? (
            <div className="interspan-profile-header-facts">
              {props.facts.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          ) : null}
          {props.links}
        </div>
        {props.actions ? <div className="interspan-profile-header-actions">{props.actions}</div> : null}
      </div>
      {props.about ? <div className="interspan-profile-header-about">{props.about}</div> : null}
      {stats.length ? (
        <dl className="interspan-profile-header-stats">
          {stats.map(({ name, value, note, part }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>
                {value}
                {note ? <small>{note}</small> : null}
              </dd>
              {part === undefined ? null : (
                <dd className="interspan-profile-header-part" aria-hidden="true">
                  {Array.from({ length: SQUARES }, (_, i) => (
                    <i key={i} data-on={i < Math.floor(part * SQUARES) ? "" : undefined} />
                  ))}
                </dd>
              )}
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}
