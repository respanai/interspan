export type ApiObject = Record<string, unknown>;
export type ApiParameter = ApiObject & { name?: string; in?: string; schema?: ApiObject; example?: unknown };
export type ApiMedia = ApiObject & { example?: unknown; examples?: ApiObject };
export type ApiResponse = ApiObject & { content?: Record<string, ApiMedia>; headers?: Record<string, ApiObject> };
export type FernExample = {
  name: string;
  headers?: Record<string, string>;
  "path-parameters"?: Record<string, unknown>;
  "query-parameters"?: Record<string, unknown>;
  "content-type"?: string;
  request?: unknown;
  response?: {
    body?: unknown;
    headers?: Record<string, string>;
    "status-code"?: number | string;
    statusCode?: number | string;
    "content-type"?: string;
  };
};
export type ApiOperationSpec = ApiObject & {
  operationId?: string;
  tags?: string[];
  parameters?: ApiParameter[];
  security?: Record<string, string[]>[];
  requestBody?: ApiObject & { content?: Record<string, ApiMedia> };
  responses?: Record<string, ApiResponse>;
  "x-fern-examples"?: FernExample[];
};
export type ApiPathItem = ApiObject & { parameters?: ApiParameter[] };
export type OpenApiDocument = ApiObject & {
  paths: Record<string, ApiPathItem>;
  tags?: Array<ApiObject & { name: string }>;
  security?: Record<string, string[]>[];
  components?: ApiObject & { securitySchemes?: Record<string, ApiObject> };
};

const methods = new Set(["get", "put", "post", "delete", "options", "head", "patch", "trace"]);

function resolve<T extends ApiObject>(document: OpenApiDocument, object: T): T {
  if (typeof object.$ref !== "string") return object;
  if (!object.$ref.startsWith("#/")) throw new Error("API explorer requires a local OpenAPI reference");
  let value: unknown = document;
  for (const segment of object.$ref.slice(2).split("/")) {
    const key = segment.replace(/~1/g, "/").replace(/~0/g, "~");
    if (!value || typeof value !== "object" || !Object.hasOwn(value, key))
      throw new Error(`Unresolved API reference: ${object.$ref}`);
    value = (value as ApiObject)[key];
  }
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error(`Invalid API reference: ${object.$ref}`);
  return {
    ...structuredClone(value),
    ...Object.fromEntries(Object.entries(object).filter(([key]) => key !== "$ref")),
  } as T;
}

function header(headers: Record<string, string> | undefined, name: string): string | undefined {
  return Object.entries(headers ?? {}).find(([key]) => key.toLowerCase() === name.toLowerCase())?.[1];
}

function selectMedia(content: Record<string, ApiMedia> | undefined, requested?: string): ApiMedia | undefined {
  if (!content) return undefined;
  const mediaType = requested?.split(";")[0]!.trim().toLowerCase();
  return (
    (mediaType ? Object.entries(content).find(([name]) => name.toLowerCase() === mediaType)?.[1] : undefined) ??
    content["application/json"] ??
    Object.values(content)[0]
  );
}

function setExample(media: ApiMedia | undefined, value: unknown) {
  if (!media || value === undefined) return;
  media.example = structuredClone(value);
  delete media.examples;
}

/** Keep the complete schemas and the selected path's shared metadata, without sibling operations or unrelated auth choices. */
export function buildOperationDocument(
  source: OpenApiDocument,
  path: string,
  method: string,
  exampleName?: string,
): OpenApiDocument {
  const document = structuredClone(source);
  const pathItem = document.paths[path];
  const key = method.toLowerCase();
  if (!pathItem || !methods.has(key) || !pathItem[key] || typeof pathItem[key] !== "object")
    throw new Error("API operation was not found");
  const operation = pathItem[key] as ApiOperationSpec;
  for (const sibling of Object.keys(pathItem)) if (methods.has(sibling) && sibling !== key) delete pathItem[sibling];
  document.paths = { [path]: pathItem };
  // Scalar renders every declared tag, even when no operation uses it. Keep
  // the selected operation's groups and their source descriptions so its
  // request controls are not pushed below unrelated empty sections.
  const selectedTags = new Set(operation.tags ?? []);
  if (document.tags) document.tags = document.tags.filter((tag) => selectedTags.has(tag.name));
  // Scalar's client initially selects document servers even when its reference
  // honors path/operation overrides. This single-operation document must use
  // the same effective server in both views.
  const effectiveServers = operation.servers ?? pathItem.servers ?? document.servers;
  if (effectiveServers !== undefined) document.servers = structuredClone(effectiveServers);

  const effectiveSecurity = operation.security ?? document.security ?? [];
  const schemes = new Set(effectiveSecurity.flatMap((requirement) => Object.keys(requirement)));
  if (document.components?.securitySchemes) {
    document.components.securitySchemes = Object.fromEntries(
      Object.entries(document.components.securitySchemes).filter(([name]) => schemes.has(name)),
    );
  }
  // Some clients inspect document-level auth even when an operation overrides it.
  // Reflect this operation's exact alternatives, including [] and anonymous {}.
  if (operation.security !== undefined || document.security !== undefined)
    document.security = structuredClone(effectiveSecurity);

  const selected = operation["x-fern-examples"]?.find((example) => example.name === exampleName);
  if (!selected) return document;

  const parameters = [pathItem, operation];
  for (const owner of parameters) {
    if (!Array.isArray(owner.parameters)) continue;
    owner.parameters = (owner.parameters as ApiParameter[]).map((parameter) => {
      const resolved = resolve(document, parameter);
      const values =
        resolved.in === "path"
          ? selected["path-parameters"]
          : resolved.in === "query"
            ? selected["query-parameters"]
            : undefined;
      const value =
        resolved.in === "header" && resolved.name
          ? header(selected.headers, resolved.name)
          : resolved.name && values && Object.hasOwn(values, resolved.name)
            ? values[resolved.name]
            : undefined;
      if (value !== undefined) {
        resolved.example = structuredClone(value);
        delete resolved.examples;
        // Scalar's editor also reads schema defaults when building a request.
        resolved.schema = { ...resolved.schema, default: structuredClone(value) };
      }
      return resolved;
    });
  }
  const declaredHeaders = new Set(
    [...(pathItem.parameters ?? []), ...(operation.parameters ?? [])]
      .filter((parameter) => parameter.in === "header")
      .map((parameter) => parameter.name?.toLowerCase()),
  );
  const authHeaders = new Set([
    "authorization",
    ...Object.values(document.components?.securitySchemes ?? {})
      .filter((scheme) => scheme.type === "apiKey" && scheme.in === "header" && typeof scheme.name === "string")
      .map((scheme) => (scheme.name as string).toLowerCase()),
  ]);
  for (const [name, value] of Object.entries(selected.headers ?? {})) {
    if (
      declaredHeaders.has(name.toLowerCase()) ||
      authHeaders.has(name.toLowerCase()) ||
      name.toLowerCase() === "content-type"
    )
      continue;
    operation.parameters ??= [];
    operation.parameters.push({ in: "header", name, example: value, schema: { type: "string", default: value } });
  }
  if (operation.requestBody) {
    operation.requestBody = resolve(document, operation.requestBody);
    setExample(
      selectMedia(operation.requestBody.content, selected["content-type"] ?? header(selected.headers, "Content-Type")),
      selected.request,
    );
  }
  if (operation.responses && selected.response) {
    const explicitStatus = selected.response["status-code"] ?? selected.response.statusCode;
    const status =
      explicitStatus === undefined
        ? Object.keys(operation.responses).find((code) => /^2\d\d$/.test(code))
        : String(explicitStatus);
    if (status && operation.responses[status]) {
      const response = resolve(document, operation.responses[status]);
      operation.responses[status] = response;
      setExample(
        selectMedia(
          response.content,
          selected.response["content-type"] ?? header(selected.response.headers, "Content-Type"),
        ),
        selected.response.body,
      );
      for (const [name, value] of Object.entries(selected.response.headers ?? {})) {
        if (!response.headers?.[name]) continue;
        response.headers[name] = { ...resolve(document, response.headers[name]), example: value };
      }
    }
  }
  return document;
}

/** Fern examples may contain placeholder auth. Keep it paired with the selected payload and only its declared security schemes. */
export function exampleAuthentication(document: OpenApiDocument, path: string, method: string, exampleName: string) {
  const operation = document.paths[path]?.[method.toLowerCase()] as ApiOperationSpec | undefined;
  const selected = operation?.["x-fern-examples"]?.find((example) => example.name === exampleName);
  const values: Record<string, { token?: string; value?: string }> = {};
  for (const [name, scheme] of Object.entries(document.components?.securitySchemes ?? {})) {
    if (scheme.type === "http" && scheme.scheme === "bearer") {
      const value = header(selected?.headers, "Authorization");
      if (value?.match(/^Bearer\s+/i)) values[name] = { token: value.replace(/^Bearer\s+/i, "") };
    } else if (scheme.type === "apiKey" && scheme.in === "header" && typeof scheme.name === "string") {
      const value = header(selected?.headers, scheme.name);
      if (value !== undefined) values[name] = { value };
    }
  }
  return { createAnySecurityScheme: false, securitySchemes: values };
}
