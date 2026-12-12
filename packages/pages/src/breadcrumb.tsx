export type BreadcrumbItem = { name: string; href: string };

/** Where a page sits, from the top down to it. The last is this page: ink, and marked as current. */
export function Breadcrumb(props: { items: BreadcrumbItem[] }) {
  return (
    <nav className="interspan-breadcrumb" aria-label="Breadcrumb">
      <ol>
        {props.items.map((item, i) => (
          <li key={item.href}>
            <a href={item.href} aria-current={i === props.items.length - 1 ? "page" : undefined}>
              {item.name}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
