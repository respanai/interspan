import { children, createUniqueId, Show, useContext, type JSX } from "solid-js";
import { flag } from "./flag";
import { Heading } from "./heading";
import { HeadingLevel, HEADINGS, levelUnder } from "./heading-level";

export type WideSectionProps = {
  id?: string;
  /** The words over it. */
  name: string;
  /** Before the name, for a service the part is about: its BrandMark. */
  icon?: JSX.Element;
  /** How many it holds, after the name: 5, "50+". */
  count?: number | string;
  /** What it stands at, after the name: a Badge. */
  badge?: JSX.Element;
  /** One button, at the end of the name's line. */
  action?: JSX.Element;
  children: JSX.Element;
};

/**
 * A part of a data page: its name over the content, which takes the whole width. A Toolbar it opens with stands on the
 * name's line, in the columns after the first, where there is room and no action.
 */
export function WideSection(props: WideSectionProps) {
  const own = createUniqueId();
  const id = () => (props.id ? `${props.id}-name` : own);
  const level = levelUnder(useContext(HeadingLevel), 2);
  const badge = children(() => props.badge);
  const action = children(() => props.action);
  const isCounted = () => props.count !== undefined && props.count !== "";
  return (
    <section class="interspan-wide-section" id={props.id} aria-labelledby={id()} data-alone={flag(!action())}>
      <div class="interspan-wide-section-head">
        <Heading
          size="heading"
          as={HEADINGS[level]}
          id={id()}
          icon={props.icon}
          title={props.name}
          badges={
            <Show when={isCounted() || badge()}>
              <Show when={isCounted()}>
                <span class="interspan-wide-section-count">{typeof props.count === "number" ? props.count.toLocaleString("en-US") : props.count}</span>
              </Show>
              {badge()}
            </Show>
          }
          actions={action()}
        />
      </div>
      <HeadingLevel.Provider value={level}>
        <div class="interspan-wide-section-content">{props.children}</div>
      </HeadingLevel.Provider>
    </section>
  );
}
