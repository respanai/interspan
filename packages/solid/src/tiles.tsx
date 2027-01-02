import { Show } from "solid-js";
import { Keyed } from "./keyed";
import { Avatar } from "./avatar";
import { AfterName, Badge, type BadgeTone, type NameTag } from "./badge";
import type { FigureRatio } from "./figure";
import { flag } from "./flag";
import type { StatusIconName } from "./status-icons";
import { Image } from "./image";
import { Anchor } from "./link";
import { ContextMenu, type MenuItem } from "./menu";

export type TileItem = {
  href: string;
  /** The picture. The title names the link, so the picture needs no words of its own. */
  src: string;
  title: string;
  /** What goes with the title: a client, a year, a category. */
  meta?: string;
  /** Whose it is, by picture and name before the meta. */
  by?: { name: string; src?: string; tag?: NameTag };
  /** A tag that ends the title's line: a state, a kind. */
  badge?: { tone: BadgeTone; label: string; /** How it stands, drawn before the words. */ mark?: StatusIconName };
  /** What can be done with it besides opening it: a right click opens these, and a long press under a finger. */
  menu?: MenuItem[];
};

/** title-meta: the meta under the title, for work. meta-title: the meta over it, for posts under a category or date. */
export type TileOrder = "title-meta" | "meta-title";

// How wide a tile shows at each window width, so the browser picks the smallest file that is sharp.
const SIZES = {
  2: "(max-width: 639px) 100vw, 50vw",
  3: "(max-width: 639px) 100vw, (max-width: 1099px) 50vw, 33vw",
  4: "(max-width: 639px) 100vw, (max-width: 1099px) 50vw, 25vw",
};

/**
 * Pictures that open something, each over its title: work, projects, posts. Two to four to a row, one on a phone.
 * Images render through ImageProvider when there is one. `priority` loads the first tiles at once: those in view when the page opens.
 */
export function Tiles(props: {
  /** What it holds, in order. */
  items: TileItem[];
  /** How many to a row on a desktop. */
  columns: 2 | 3 | 4;
  /** The shape it keeps, width to height. */
  ratio: FigureRatio;
  /** Which line comes first: the title, or the line about it. */
  order?: TileOrder;
  /** How many of the first load at once. */
  priority?: number;
}) {
  return (
    <ul class="interspan-tiles" data-columns={props.columns} data-ratio={props.ratio} data-order={props.order ?? "title-meta"}>
      <Keyed each={props.items} by={(item) => item.href}>
        {(item, i) => (
          <li>
            <ContextMenu label={`Actions for ${item().title}`} title={item().title} items={item().menu ?? []}>
              <Anchor href={item().href}>
                <span class="interspan-tiles-image">
                  <Image src={item().src} alt="" sizes={SIZES[props.columns]} priority={i() < (props.priority ?? 0)} />
                </span>
                <span class="interspan-tiles-head">
                  <span class="interspan-tiles-title">{item().title}</span>
                  <Show when={item().badge}>{(badge) => <Badge tone={badge().tone} mark={badge().mark}>{badge().label}</Badge>}</Show>
                </span>
                <Show when={item().meta || item().by}>
                  <span class="interspan-tiles-meta" data-by={flag(item().by !== undefined)}>
                    <Show when={item().by}>{(by) => <Avatar name={by().name} src={by().src} showName marks={<AfterName tag={by().tag} />} />}</Show>
                    {item().meta}
                  </span>
                </Show>
              </Anchor>
            </ContextMenu>
          </li>
        )}
      </Keyed>
    </ul>
  );
}
