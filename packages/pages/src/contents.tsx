export type ContentsItem = { name: string; href: string };

/** The parts of the page you are reading, as links to them. */
export function Contents(props: { items: ContentsItem[] }) {
  return (
    <nav className="interspan-contents" aria-label="On this page">
      <ol>
        {props.items.map((item) => (
          <li key={item.href}>
            <a href={item.href}>{item.name}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
