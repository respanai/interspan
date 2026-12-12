import type { FigureRatio } from "./figure";

export type TileItem = {
  href: string;
  /** The picture. The title names the link, so the picture needs no words of its own. */
  src: string;
  title: string;
  /** What follows the title: a client, a year. */
  meta?: string;
};

/** Pictures that open something, each over its title: work, projects, posts. Two to four to a row, one on a phone. */
export function Tiles(props: { items: TileItem[]; columns: 2 | 3 | 4; ratio: FigureRatio }) {
  return (
    <ul className="interspan-tiles" data-columns={props.columns} data-ratio={props.ratio}>
      {props.items.map((item) => (
        <li key={item.href}>
          <a href={item.href}>
            <img src={item.src} alt="" loading="lazy" decoding="async" />
            <span className="interspan-tiles-title">{item.title}</span>
            {item.meta ? <span className="interspan-tiles-meta">{item.meta}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}
