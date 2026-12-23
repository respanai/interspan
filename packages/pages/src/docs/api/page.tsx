import type { ReactNode } from "react";
import type { ApiOperationSpec, ApiResponse, OpenApiDocument } from "./operation";
import { createRequestModel } from "./request";
import { referencedComponents } from "./spec";
import { ApiView } from "./view";

/** One endpoint of a spec: its method and its path as the spec writes it. */
export type Endpoint = { method: string; path: string };
/**
 * A path on this site that passes a request on, for an API whose own headers a browser may not send from another site.
 * `path` is asked in the API's place, with the address it is for in `header`. Left out, every request goes to the API itself.
 */
export type Relay = { path: string; header: string };

/**
 * An endpoint's page: what it takes and returns, and a place to try it. Only this endpoint and the schemas it names
 * cross to the browser.
 */
export function ApiPage(props: {
  spec: OpenApiDocument;
  endpoint: Endpoint;
  header: ReactNode;
  footer: ReactNode;
  relay?: Relay;
  children: ReactNode;
}) {
  const { spec, endpoint } = props;
  const pathItem = spec.paths[endpoint.path];
  if (!pathItem) throw new Error(`The spec has no path ${endpoint.path}.`);
  const operation = pathItem[endpoint.method.toLowerCase()] as ApiOperationSpec;
  const components = referencedComponents(spec, [pathItem, operation], operation.security ?? spec.security ?? []);
  const model = createRequestModel(
    { ...spec, paths: { [endpoint.path]: pathItem }, components } as OpenApiDocument,
    endpoint.path,
    endpoint.method,
  );
  // The answers the spec gives an example for, under their status.
  const responses = Object.entries((operation.responses ?? {}) as Record<string, ApiResponse>).flatMap(
    ([status, response]) => {
      const example = response.content?.["application/json"]?.example;
      return example === undefined ? [] : [{ name: status, code: JSON.stringify(example, null, 2) }];
    },
  );
  return (
    <ApiView
      key={`${endpoint.method} ${endpoint.path}`}
      model={model}
      responses={responses}
      header={props.header}
      footer={props.footer}
      relay={props.relay}
    >
      {props.children}
    </ApiView>
  );
}
