import type { ReactElement, ReactNode } from "react";
import { Code, Heading, Method, Pager, Row, Stack, type HttpMethod } from "../index";
import { ApiPage, type Endpoint } from "./api/page";
import type { OpenApiDocument } from "./api/operation";
import { Beside } from "./beside";
import { blocks, Flow, outline } from "./mdx";
import { Rail } from "./rail";
import { Socials, type Social } from "./socials";
import { say } from "../words";

type Link = { href: string; title: string };

/**
 * A docs page: its title with the page's actions, the text, and its end: the pages before and after, the site's places
 * elsewhere and the credit. Beside the text stands a rail: the page's parts, or for an endpoint its request panel.
 */
export function DocsPage(props: {
  title: string;
  /** Beside the title, such as Copy page. */
  actions?: ReactNode;
  /** A line under the title, such as a changelog entry's day. */
  meta?: ReactNode;
  /** The compiled page, rendered with `docsComponents()`. */
  content: ReactNode;
  /** Prose sets the text. Off for a page that lays out its own parts, such as a changelog. */
  prose?: boolean;
  previous?: Link;
  next?: Link;
  socials?: Social[];
  /** An endpoint's page: the spec, the endpoint and the server it is called on. */
  api?: { spec: OpenApiDocument; endpoint: Endpoint; server: string };
}) {
  const { anchors, children: top } = blocks(props.content);
  // The anchors go back around the text, one box each, so the text stays one block of the page.
  const body = anchors.reduceRight<ReactElement>(
    (inner, id) => <div id={id}>{inner}</div>,
    props.prose === false ? <>{top}</> : <Flow>{top}</Flow>,
  );
  const { api } = props;
  const header = (
    <Stack gap={24} as="header">
      <Heading title={props.title} actions={props.actions} />
      {api ? (
        <Row gap={8}>
          <Method method={api.endpoint.method.toUpperCase() as HttpMethod} />
          <Code copy>{api.server.replace(/\/$/, "") + api.endpoint.path}</Code>
        </Row>
      ) : null}
      {props.meta}
    </Stack>
  );
  const footer = (
    <Stack gap={24}>
      {props.previous ? (
        <Pager previous={props.previous} next={props.next} />
      ) : props.next ? (
        <Pager next={props.next} />
      ) : null}
      <div className="interspan-docs-end">
        {props.socials?.length ? <Socials places={props.socials} /> : <span />}
        <a
          className="interspan-docs-credit"
          href="https://interspan.respan.ai"
          target="_blank"
          rel="noopener noreferrer"
        >
          {say("Built with")} <b>Interspan</b>
        </a>
      </div>
    </Stack>
  );
  if (api)
    return (
      <ApiPage spec={api.spec} endpoint={api.endpoint} header={header} footer={footer}>
        {body}
      </ApiPage>
    );
  // Each part of the page, with the headings and steps inside it: the rail opens the part being read.
  const parts = outline(top);
  return (
    <Beside rail={parts.length > 1 ? <Rail items={parts} /> : null} kind="words" narrow="hidden">
      <Stack gap={64}>
        {header}
        {body}
        {footer}
      </Stack>
    </Beside>
  );
}
