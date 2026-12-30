import { Button } from "./button";

/** The close of a page or a post: one line and the one action it leads to, between two hairlines. */
export function CallToAction(props: {
  /** The line. */
  text: string;
  /** The words of the button. */
  action: string;
  href: string;
}) {
  return (
    <aside className="interspan-call-to-action">
      <p>{props.text}</p>
      <Button size="large" variant="primary" href={props.href}>
        {props.action}
      </Button>
    </aside>
  );
}
