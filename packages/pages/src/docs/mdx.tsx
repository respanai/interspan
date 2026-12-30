import { Children, Fragment, isValidElement, type ComponentProps, type ReactElement, type ReactNode } from "react";
import {
  Accordion as Disclosure,
  Callout,
  Cell as GridCell,
  Grid,
  CodeBlock,
  CodeGroup,
  Diagram,
  InMode,
  Link,
  LinkCard,
  Method,
  Prose,
  Row,
  Steps as Sequence,
  Tabs as Views,
  type CalloutTone,
  type DrawnDiagram,
  type HighlightedCode,
  type HttpMethod,
} from "../index";
import { say } from "../words";
import { anchorsOf } from "../anchor";

type Content = { children?: ReactNode; title?: string; id?: string };

/** The words inside a piece of MDX, without its markup. */
export function text(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") return String(child);
      return isValidElement<{ children?: ReactNode }>(child) ? text(child.props.children) : "";
    })
    .join("");
}

/** An empty mark the content keeps so an address that pointed at an earlier heading still lands here. */
const isAlias = (child: unknown): child is ReactElement =>
  isValidElement<Record<string, unknown>>(child) && "data-docs-fragment-alias" in child.props;
/** Those marks among a component's children: set before the component, since Interspan's parts take only their own items. */
function aliases(children: ReactNode): ReactElement[] {
  return Children.toArray(children).flatMap((child) =>
    isAlias(child)
      ? [child]
      : isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
        ? aliases(child.props.children)
        : [],
  );
}

/** The elements of one kind among a component's children; MDX wraps some in fragments and adds blank strings. */
function childrenOf<P>(children: ReactNode, kind: unknown, owner: string): ReactElement<P>[] {
  return Children.toArray(children).flatMap((child) => {
    if (typeof child === "string" && !child.trim()) return [];
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment)
      return childrenOf<P>(child.props.children, kind, owner);
    if (isAlias(child)) return [];
    if (!isValidElement<P>(child) || (child.type !== kind && (child.type as { kind?: unknown }).kind !== kind))
      throw new Error(`${owner} holds something it cannot show.`);
    return [child];
  });
}

/** Interspan tells tabs, steps and accordion items apart by name, so a name used twice takes a number. */
function named<T>(items: T[], name: (item: T, index: number) => string) {
  const seen = new Map<string, number>();
  return items.map((item, index) => {
    const base = name(item, index);
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return { item, name: count > 1 ? `${base} ${count}` : base };
  });
}

/** Cards two to a row. Interspan's Grid gives them one height and the same space between rows as between the two. */
export function Pairs({ children }: { children: ReactNode[] }) {
  return (
    <Grid>
      {children.map((card, at) => (
        <GridCell key={at} span={2}>
          {card}
        </GridCell>
      ))}
    </Grid>
  );
}

/** A fenced block as Markdown wrote it: its lines, its language and the file it names. */
type Fence = { code: string; lang: string; title?: string };

/**
 * A fence's parts. A highlighter that ran while compiling (Nextra's) has already split the lines into markup, so they are
 * read back to text; the language is the `data-language` it sets, or the `language-*` class Markdown puts on `<code>`.
 */
function fenceOf({ children, ...props }: ComponentProps<"pre">): Fence {
  const data = props as { "data-language"?: string; "data-filename"?: string };
  const inner = Children.toArray(children)[0];
  const className = isValidElement<{ className?: string; "data-language"?: string }>(inner) ? inner.props : {};
  const lang =
    data["data-language"] ??
    className["data-language"] ??
    /(?:^|\s)language-(\S+)/.exec(className.className ?? "")?.[1] ??
    "text";
  return { code: text(children).replace(/\n$/, ""), lang, title: data["data-filename"] };
}

/** What a diagram shows, for a screen reader: its `accTitle` or `title` line, else its kind. */
const diagramLabel = (source: string) =>
  /^\s*(?:accTitle|title)\s*:?\s*(.+)$/m.exec(source)?.[1]?.trim() ??
  `${/^\s*(\w+)/.exec(source.replace(/^---[\s\S]*?---/, ""))?.[1] ?? "Mermaid"} diagram`;
/**
 * A page's top-level blocks. Some pages wrap everything in one plain div that only carries an anchor (each changelog
 * entry does): the blocks inside it are the page's blocks, and the anchor is set down on its own before them.
 */
export function blocks(content: ReactNode): { anchors: string[]; children: ReactNode[] } {
  const anchors: string[] = [];
  const open = (nodes: ReactNode): ReactNode[] =>
    Children.toArray(nodes).flatMap((child) => {
      if (!isValidElement<Content & { className?: string }>(child)) return [child];
      if (child.type === Fragment) return open(child.props.children);
      if (child.type === "div" && !child.props.className) {
        if (child.props.id) anchors.push(child.props.id);
        return open(child.props.children);
      }
      return [child];
    });
  return { anchors, children: open(content) };
}

/** Text and the parts set in it, as one Prose: Prose styles only its own plain text and leaves Interspan's parts as they are. */
export function Flow({ children }: { children?: ReactNode }) {
  return <Prose>{folds(children)}</Prose>;
}
/** Folded parts in a row are one Accordion, so they share their rules instead of standing a paragraph apart. */
function folds(children: ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  let run: ReactElement<ComponentProps<"details">>[] = [];
  const close = () => {
    if (run.length)
      out.push(<Disclosure key={`folds-${out.length}`} items={run.map((item) => fold(item.props.children))} />);
    run = [];
  };
  for (const child of Children.toArray(children)) {
    if (isValidElement<ComponentProps<"details">>(child) && child.type === Details) {
      run.push(child);
      continue;
    }
    if (typeof child === "string" && !child.trim() && run.length) continue;
    close();
    out.push(child);
  }
  close();
  return out;
}

function Steps({ children }: Content) {
  const steps = stepsOf(children);
  return (
    <>
      {aliases(children)}
      <Sequence items={steps.map(({ item, name }) => ({ title: name, content: <Flow>{item.props.children}</Flow> }))} />
    </>
  );
}
const stepsOf = (children: ReactNode) =>
  named(childrenOf<Content>(children, Step, "Steps"), (step, index) => step.props.title || say("Step {number}", { number: index + 1 }));
/**
 * The page's parts for the rail: each second-level heading, and inside it the third-level headings and the steps
 * that stand on the page itself. What sits inside tabs or an accordion is not always on the page, so it is left out.
 */
export function outline(
  children: ReactNode,
): { name: string; href: string; items: { name: string; href: string }[] }[] {
  const parts: ReturnType<typeof outline> = [];
  const walk = (nodes: ReactNode) => {
    for (const child of Children.toArray(nodes)) {
      if (!isValidElement<Content>(child)) continue;
      if (child.type === Fragment) walk(child.props.children);
      else if (child.type === "h2" && child.props.id)
        parts.push({ name: text(child.props.children), href: "#" + child.props.id, items: [] });
      else if (child.type === "h3" && child.props.id)
        parts.at(-1)?.items.push({ name: text(child.props.children), href: "#" + child.props.id });
      else if (child.type === Steps) {
        const steps = stepsOf(child.props.children);
        // Interspan's Steps gives its headings these anchors.
        for (const [i, anchor] of anchorsOf(steps.map(({ name }) => ({ title: name }))).entries())
          parts.at(-1)?.items.push({ name: steps[i]?.name ?? "", href: "#" + anchor });
      }
    }
  };
  walk(children);
  return parts;
}

function Step({ children }: Content) {
  return <>{children}</>;
}

function Tab({ children }: Content) {
  return <>{children}</>;
}

const note = (tone: CalloutTone) =>
  function Note({ children }: Content) {
    return (
      <Callout tone={tone}>
        <Flow>{children}</Flow>
      </Callout>
    );
  };
const Note = note("note"),
  Tip = note("tip"),
  Warning = note("warning");

function Accordion({ children, title }: Content) {
  return <Disclosure items={[{ name: title ?? say("Details"), content: <Flow>{children}</Flow> }]} />;
}
function AccordionGroup({ children }: Content) {
  const items = named(
    childrenOf<Content>(children, Accordion, "AccordionGroup"),
    (item) => item.props.title ?? say("Details"),
  );
  return (
    <>
      {aliases(children)}
      <Disclosure items={items.map(({ item, name }) => ({ name, content: <Flow>{item.props.children}</Flow> }))} />
    </>
  );
}

function Frame({ children, caption }: Content & { caption?: ReactNode }) {
  return (
    <figure>
      {children}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

function Update({ children, label, id }: Content & { label: string }) {
  return (
    <>
      <h2 id={id}>{label}</h2>
      {children}
    </>
  );
}

/** A card that leads somewhere: Interspan's LinkCard is a name and one line, so an icon name is not shown. */
function Card({ children, title = "", href = "" }: Content & { href?: string; icon?: string }) {
  return <LinkCard href={href} name={title} description={text(children).trim()} />;
}
function Cards({ children }: Content) {
  return <Pairs>{childrenOf<Content>(children, Card, "Cards")}</Pairs>;
}

function H1({ children, id }: ComponentProps<"h1">) {
  return <h2 id={id}>{children}</h2>;
}

/** A folded part of the text, such as an endpoint's full OpenAPI source: Interspan's Accordion, named by its summary. */
function Details({ children }: ComponentProps<"details">) {
  return <Disclosure items={[fold(children)]} />;
}
function fold(children: ReactNode) {
  const parts = Children.toArray(children);
  const summary = parts.find((child) => isValidElement(child) && child.type === "summary");
  // The source is written as a bare <pre> in the MDX, which the compiler does not pass through `pre`: it is code all the same.
  const content = parts
    .filter((child) => child !== summary)
    .map((child) =>
      isValidElement(child) && child.type === "pre" ? (
        <CodeBlock key={child.key} code={text(child).replace(/\n$/, "")} />
      ) : (
        child
      ),
    );
  return { name: summary ? text(summary) : say("Details"), content: <Flow>{content}</Flow> };
}

const METHODS = new Set<string>(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]);
/** A cell that names only HTTP methods, as in a table of endpoints, shows them as Interspan's Method tags. */
function Cell(props: ComponentProps<"td">) {
  const parts = Children.toArray(props.children).filter(
    (child) => !(typeof child === "string" && /^[\s,]*$/.test(child)),
  );
  const methods = parts.every((child) => isValidElement(child) && child.type === "code" && METHODS.has(text(child)));
  if (!parts.length || !methods) return <td {...props} />;
  return (
    <td {...props}>
      <Row gap={8}>
        {parts.map((child) => (
          <Method key={text(child)} method={text(child) as HttpMethod} />
        ))}
      </Row>
    </td>
  );
}

/** A table keeps to the text's width: see docs.css. */
function Table(props: ComponentProps<"table">) {
  return (
    <div data-docs-wide="">
      <table {...props} />
    </div>
  );
}

// Every element the MDX compiler looks up is named here, so nothing falls back to another theme.
const plain = Object.fromEntries(
  [
    "blockquote",
    "br",
    "code",
    "del",
    "div",
    "em",
    "h2",
    "h3",
    "hr",
    "iframe",
    "input",
    "li",
    "ol",
    "p",
    "section",
    "span",
    "strong",
    "sub",
    "summary",
    "sup",
    "tbody",
    "th",
    "thead",
    "tr",
    "ul",
  ].map((tag) => [tag, tag]),
);

/** Where a link in the text leads, and what an image shows: each site answers these for its own files. */
export type DocsResolve = {
  /** A link's address on the site. A page's own anchors (`#...`) are never passed. */
  href?: (href: string) => string;
  /** An image's attributes, such as its size or its address on a CDN. */
  image?: (props: ComponentProps<"img">) => ComponentProps<"img">;
  /** Colors a fence: `highlight` from interspan/highlight. Without it, code stays plain. */
  highlight?: (code: string, lang: string) => Promise<HighlightedCode>;
  /** Draws a ```mermaid fence: `drawDiagram` from interspan/diagram. Without it, the source shows as code. */
  diagram?: (source: string) => Promise<DrawnDiagram>;
};

/**
 * The components a compiled MDX page takes: Markdown's own elements and the parts docs write in MDX (Steps, Tabs,
 * Note, Tip, Warning, Accordion, Cards, Frame, Update), each as Interspan's own.
 */
export function docsComponents(resolve: DocsResolve = {}) {
  const href = resolve.href ?? ((value: string) => value);
  const color = async (fence: Fence) => (resolve.highlight ? resolve.highlight(fence.code, fence.lang) : fence.code);
  /** A Mermaid diagram, drawn on the server, from a ```mermaid fence or Nextra's `<Mermaid chart>`. */
  async function Mermaid({ chart }: { chart: string }) {
    if (!resolve.diagram) return <CodeBlock code={chart} />;
    return <Diagram diagram={await resolve.diagram(chart)} label={diagramLabel(chart)} />;
  }
  /** A fenced block, colored when the site passes a highlighter. */
  async function Pre(props: ComponentProps<"pre">) {
    const fence = fenceOf(props);
    if (fence.lang === "mermaid" && resolve.diagram) return <Mermaid chart={fence.code} />;
    return <CodeBlock code={await color(fence)} title={fence.title} />;
  }
  /** Tabs of code are a CodeGroup; any other tabs hold their own text. */
  async function Tabs({ children }: Content) {
    const tabs = named(
      childrenOf<Content>(children, Tab, "Tabs"),
      (tab, index) => tab.props.title || say("Example {number}", { number: index + 1 }),
    );
    // The same code written several ways is a CodeGroup: the choice is kept and shared by every group with the same names.
    const blocks = tabs.map(({ item }) => {
      const inner = Children.toArray(item.props.children).filter(
        (child) => !(typeof child === "string" && !child.trim()),
      );
      return inner.length === 1 && isValidElement<ComponentProps<"pre">>(inner[0]) && inner[0].type === Pre
        ? fenceOf(inner[0].props)
        : null;
    });
    if (blocks.every((block) => block !== null)) {
      const code = await Promise.all(blocks.map((block) => color(block!)));
      return (
        <CodeGroup
          label={say("Code")}
          syncKey={tabs.map((tab) => tab.name).join("|")}
          items={tabs.map((tab, index) => ({ name: tab.name, code: code[index]! }))}
        />
      );
    }
    return (
      <>
        {aliases(children)}
        <Views
          label={say("Options")}
          variant="line"
          tabs={tabs.map(({ item, name }) => ({ name, content: <Flow>{item.props.children}</Flow> }))}
        />
      </>
    );
  }
  /** A link in the text. */
  function Anchor({ href: to = "", children }: ComponentProps<"a">) {
    return (
      <Link href={to.startsWith("#") ? to : href(to)} variant="inline">
        {children}
      </Link>
    );
  }
  /** An image drawn for one mode is marked with Tailwind's `dark:hidden` or `dark:block`; here the mode picks it. */
  function Image({ className, ...props }: ComponentProps<"img">) {
    const image = <img {...(resolve.image ? resolve.image(props) : props)} alt={props.alt} />;
    const only = className?.includes("dark:hidden") ? "light" : className?.includes("dark:block") ? "dark" : null;
    return only ? <InMode name={only}>{image}</InMode> : image;
  }
  /** A card, its link set as the text's are. Cards knows it by its kind. */
  const LinkedCard = Object.assign(
    (props: ComponentProps<typeof Card>) => <Card {...props} href={href(props.href ?? "")} />,
    { kind: Card },
  );
  return {
    ...plain,
    table: Table,
    td: Cell,
    details: Details,
    a: Anchor,
    pre: Pre,
    img: Image,
    h1: H1,
    h4: "h4",
    h5: "h5",
    h6: "h6",
    Mermaid,
    Steps,
    Step,
    Tabs,
    Tab,
    Note,
    Tip,
    Warning,
    Accordion,
    AccordionGroup,
    Frame,
    Update,
    Card: LinkedCard,
    Cards,
  };
}
