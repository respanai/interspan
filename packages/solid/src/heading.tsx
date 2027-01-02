import { children, createSignal, Show, useContext, type JSX } from "solid-js";
import { BeforeTitle, type Issue } from "./issue-key";
import { Keyed } from "./keyed";
import { Dynamic } from "solid-js/web";
import type { RenameOptions } from "./rename";
import { HeadingLevel, HEADINGS, levelUnder, type HeadingTag } from "./heading-level";
import { Anchor } from "./link";
import { RenameInput } from "./rename-input";

export type HeadingFact = { name: string; value: JSX.Element };
export type HeadingSize = "display" | "title" | "heading";
const LEVEL = { display: 1, title: 2, heading: 3 } as const;

/**
 * A title, the line that says what it is about and the actions that belong to it, set as one unit: the line stands
 * 24 under a page title and 16 under the others, and the actions sit on the title's line at the end.
 * Use it for every page and section title that has words or actions with it, so no page picks its own gap.
 * display is the page's title (h1), title a part of the page (h2), heading a group inside a part (h3). In a wide Section
 * it is read out at least one level under the section's name.
 */
export function Heading(props: {
  /** display when left out, and heading in a wide Section. */
  size?: HeadingSize;
  /** The level it is read out at, where the size alone would say the wrong one: h1 for the title-size name of an app's screen. */
  as?: HeadingTag;
  title: string;
  /** The issue it is about, before the title: how urgent it is and its key. Not part of what is renamed. */
  issue?: Issue;
  /** Before the title, for a page about a person: their Avatar, so that picture and name are one. */
  avatar?: JSX.Element;
  /** Before the title, for a part about a brand or a service: its BrandMark. */
  icon?: JSX.Element;
  /** Double click to edit in place. The same state can open it from an action or shortcut. */
  rename?: RenameOptions & { editing: boolean; onEditingChange: (editing: boolean) => void };
  /** Right after the title, for a person: what to know of them, as a Badge that says OOO. The title is cut before it is. */
  tag?: JSX.Element;
  /** What it is or stands at, on the title's line: a Badge, a star. */
  badges?: JSX.Element;
  /** One or two plain sentences. */
  description?: JSX.Element;
  /** What there is to know of it at a glance, on one line under the title, the most important first. */
  facts?: HeadingFact[];
  /** Buttons for what the page or part is for. One primary at most. A ControlColumn last keeps a time range over a Toolbar's end. */
  actions?: JSX.Element;
  /** A page title's filters and search: what shapes the list under it, on its own lines under the title. In an app,
   * pickers alone stand on the title's line from a tablet up, before the actions. There the
   * title and its tools hold at the window's top while the work scrolls. */
  tools?: JSX.Element;
  /** Where a screen in an app was opened from, such as its list: an arrow before the title. `name` is what it goes to. On a phone
   * whose header stands in the title's row a swipe goes there instead, and the arrow is only read out. */
  back?: { name: string; href: string };
  id?: string;
}) {
  const level = useContext(HeadingLevel);
  const size = () => props.size ?? (level ? "heading" : "display");
  const actions = children(() => props.actions);
  const description = children(() => props.description);
  const tools = children(() => props.tools);
  let heading!: HTMLHeadingElement;
  const [error, setError] = createSignal("");
  const finish = (focus: boolean) => {
    setError("");
    props.rename?.onEditingChange(false);
    if (focus) heading.focus({ preventScroll: true });
  };
  const avatar = children(() => props.avatar), icon = children(() => props.icon), badges = children(() => props.badges), nameTag = children(() => props.tag);
  const tag = () => props.as ?? HEADINGS[levelUnder(level, LEVEL[size()])];
  const Title = () => (
    <Dynamic
      component={tag()}
      class="interspan-heading-title"
      id={props.id}
      ref={heading}
      tabIndex={props.rename ? -1 : undefined}
      onDblClick={event => {
        if (!props.rename || props.rename.editing || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        props.rename.onEditingChange(true);
      }}
      onKeyDown={event => {
        if (props.rename && !props.rename.editing && event.key === "F2") {
          event.preventDefault();
          props.rename.onEditingChange(true);
        }
      }}
    >
      <Show when={props.rename?.editing && props.rename} fallback={<><BeforeTitle issue={props.issue} />{props.title}</>}>
        {(options) => <>
          <span aria-hidden="true" class="interspan-rename-sizer">{props.title}</span>
          <RenameInput value={props.title} options={options()} onClose={finish} onError={setError} />
        </>}
      </Show>
    </Dynamic>
  );
  return (
    <div class="interspan-heading" data-size={size()} data-back={props.back ? "" : undefined} data-page-title={tag() === "h1" ? "" : undefined}>
      <Show when={props.back}>{(back) => <Anchor class="interspan-heading-back" href={back().href} aria-label={back().name}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3 2 8l5 5M2 8h12" /></svg></Anchor>}</Show>
      <Show when={avatar() || icon() || nameTag() || badges()} fallback={<Title />}>
        <div class="interspan-heading-name" data-avatar={avatar() ? "" : undefined}>
          {avatar()}
          <Show when={icon()}><span class="interspan-heading-icon" aria-hidden="true">{icon()}</span></Show>
          <Title />
          <Show when={nameTag()}><span class="interspan-after-name">{nameTag()}</span></Show>
          <Show when={badges()}><div class="interspan-heading-badges">{badges()}</div></Show>
        </div>
      </Show>
      <Show when={actions()}>
        <div class="interspan-heading-actions">{actions()}</div>
      </Show>
      <Show when={props.rename?.editing && error()}>
        <span role="alert" class="interspan-rename-error">{error()}</span>
      </Show>
      <Show when={description()}>
        <p class="interspan-heading-description">{description()}</p>
      </Show>
      <Show when={props.facts?.length}>
        <dl class="interspan-heading-facts">
          <Keyed each={props.facts} by={(fact) => fact.name}>
            {(fact) => (
              <div>
                <dt>{fact().name}</dt>
                <dd>{fact().value}</dd>
              </div>
            )}
          </Keyed>
        </dl>
      </Show>
      <Show when={tools()}>
        <div class="interspan-heading-tools">{tools()}</div>
      </Show>
    </div>
  );
}
