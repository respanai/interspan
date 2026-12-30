"use client";

import type { ReactNode } from "react";
import { Stack } from "../../index";
import { Beside } from "../beside";
import type { Relay } from "./page";
import type { RequestModel } from "./request";
import { RequestBuilder, type ApiExample } from "./request-builder";

/**
 * An endpoint, the way an API reference reads: what it takes and returns in the text, and beside it the request panel,
 * kept in view while the text scrolls. On a narrow window the panel stands after the text.
 */
export function ApiView(props: {
  model: RequestModel;
  responses: ApiExample[];
  header: ReactNode;
  footer: ReactNode;
  relay?: Relay;
  children: ReactNode;
}) {
  return (
    <Beside rail={<RequestBuilder model={props.model} responses={props.responses} relay={props.relay} />} kind="code" narrow="below">
      <Stack gap={64}>
        {props.header}
        {props.children}
        {props.footer}
      </Stack>
    </Beside>
  );
}
