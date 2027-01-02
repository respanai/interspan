"use client";
import { useContext, useId, type ReactNode } from "react";
import { flag } from "./flag";
import { Heading } from "./heading";
import { HeadingLevel, HEADINGS, levelUnder } from "./heading-level";

export type WideSectionProps = {
  id?: string;
  /** The words over it. */
  name: string;
  /** Before the name, for a service the part is about: its BrandMark. */
  icon?: ReactNode;
  /** How many it holds, after the name: 5, "50+". */
  count?: number | string;
  /** What it stands at, after the name: a Badge. */
  badge?: ReactNode;
  /** One button, at the end of the name's line. */
  action?: ReactNode;
  children: ReactNode;
};

/**
 * A part of a data page: its name over the content, which takes the whole width. A Toolbar it opens with stands on the
 * name's line, in the columns after the first, where there is room and no action.
 */
export function WideSection(props: WideSectionProps) {
  const own = useId();
  const id = props.id ? `${props.id}-name` : own;
  const level = levelUnder(useContext(HeadingLevel), 2);
  const { count, badge } = props;
  const isCounted = count !== undefined && count !== "";
  return (
    <section className="interspan-wide-section" id={props.id} aria-labelledby={id} data-alone={flag(!props.action)}>
      <div className="interspan-wide-section-head">
        <Heading
          size="heading"
          as={HEADINGS[level]}
          id={id}
          icon={props.icon}
          title={props.name}
          badges={isCounted || badge ? (
            <>
              {isCounted ? <span className="interspan-wide-section-count">{typeof count === "number" ? count.toLocaleString("en-US") : count}</span> : null}
              {badge}
            </>
          ) : undefined}
          actions={props.action}
        />
      </div>
      <HeadingLevel.Provider value={level}>
        <div className="interspan-wide-section-content">{props.children}</div>
      </HeadingLevel.Provider>
    </section>
  );
}
