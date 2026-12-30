import {
  buildOperationDocument,
  type ApiObject,
  type ApiOperationSpec,
  type ApiParameter,
  type OpenApiDocument,
} from "./operation";

export type RequestValue = { enabled: boolean; value: string };
export type RequestParameter = ApiParameter & { name: string; in: string; key: string; schema: ApiObject };
export type RequestSecurityOption = {
  label: string;
  schemes: Array<{ name: string; definition: ApiObject }>;
  anonymous: boolean;
};
export type RequestFormField = { name: string; required: boolean; schema: ApiObject; binary: boolean };
export type RequestModel = {
  path: string;
  method: string;
  document: OpenApiDocument;
  operation: ApiOperationSpec;
  servers: Array<{ url: string; description?: string }>;
  parameters: RequestParameter[];
  securityOptions: RequestSecurityOption[];
  contentTypes: string[];
  examples: string[];
  exampleName?: string;
};
export type RequestDraft = {
  serverUrl: string;
  parameterValues: Record<string, RequestValue>;
  securityIndex: number;
  credentials: Record<string, string>;
  contentType: string;
  bodyText: string;
  formValues: Record<string, RequestValue>;
  files: Record<string, File | undefined>;
};
export type RequestFormEntry = { name: string; value: string | File; file: boolean };
export type BuiltRequest = {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: BodyInit;
  bodyKind: "none" | "json" | "text" | "urlencoded" | "multipart";
  errors: string[];
  formEntries: RequestFormEntry[];
  textBody?: string;
};

/** Resolve local source references without changing the downloaded OpenAPI document. */
export function resolveRequestSchema(
  document: OpenApiDocument,
  value: unknown,
  visited = new Set<string>(),
): ApiObject {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const object = value as ApiObject;
  if (typeof object.$ref !== "string") return object;
  const ref = object.$ref;
  if (!ref.startsWith("#/")) throw new Error("Request editor requires a local OpenAPI reference");
  if (visited.has(ref)) return {};
  let resolved: unknown = document;
  for (const segment of ref.slice(2).split("/")) {
    const name = segment.replace(/~1/g, "/").replace(/~0/g, "~");
    if (!resolved || typeof resolved !== "object" || !Object.hasOwn(resolved, name))
      throw new Error(`Unresolved API reference: ${ref}`);
    resolved = (resolved as ApiObject)[name];
  }
  const next = new Set(visited).add(ref);
  return {
    ...resolveRequestSchema(document, resolved, next),
    ...Object.fromEntries(Object.entries(object).filter(([key]) => key !== "$ref")),
  };
}

function objects(value: unknown): Record<string, ApiObject> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, ApiObject>) : {};
}
function display(value: unknown): string {
  return typeof value === "string" ? value : value === undefined ? "" : JSON.stringify(value);
}
function firstExample(object: ApiObject): unknown {
  if (object.example !== undefined) return object.example;
  for (const example of Object.values(objects(object.examples))) if (example.value !== undefined) return example.value;
  return undefined;
}
function sample(document: OpenApiDocument, raw: unknown, depth = 0): unknown {
  if (depth > 8) return undefined;
  const schema = resolveRequestSchema(document, raw);
  const example = firstExample(schema);
  if (example !== undefined) return example;
  if (schema.default !== undefined) return schema.default;
  if (Array.isArray(schema.enum) && schema.enum.length) return schema.enum[0];
  if (Array.isArray(schema.allOf))
    return Object.assign({}, ...schema.allOf.map((part) => sample(document, part, depth + 1)));
  const alternatives = schema.oneOf ?? schema.anyOf;
  if (Array.isArray(alternatives)) return sample(document, alternatives[0], depth + 1);
  if (schema.type === "object" || schema.properties) {
    const result: Record<string, unknown> = {};
    for (const name of Array.isArray(schema.required) ? (schema.required as string[]) : []) {
      const property = objects(schema.properties)[name];
      if (!property || property.readOnly === true || property.format === "binary") continue;
      const value = sample(document, property, depth + 1);
      if (value !== undefined) result[name] = value;
    }
    return result;
  }
  if (schema.type === "array") return [];
  if (schema.type === "boolean") return false;
  if (schema.type === "integer" || schema.type === "number")
    return typeof schema.minimum === "number" ? schema.minimum : 0;
  if (schema.type === "string") return "";
  return undefined;
}

export function createRequestModel(
  source: OpenApiDocument,
  path: string,
  method: string,
  exampleName?: string,
): RequestModel {
  const document = buildOperationDocument(source, path, method, exampleName);
  const item = document.paths[path]!;
  const operation = item[method.toLowerCase()] as ApiOperationSpec;
  const effective = new Map<string, RequestParameter>();
  for (const raw of [...(item.parameters ?? []), ...(operation.parameters ?? [])]) {
    const parameter = resolveRequestSchema(document, raw) as ApiParameter;
    if (!parameter.name || !parameter.in) continue;
    const key = `${parameter.in}:${parameter.name}`;
    effective.set(key, {
      ...parameter,
      name: parameter.name,
      in: parameter.in,
      key,
      schema: resolveRequestSchema(document, parameter.schema),
    });
  }
  const protectedHeaders = new Set([
    "authorization",
    "content-type",
    ...Object.values(document.components?.securitySchemes ?? {})
      .filter((scheme) => scheme.type === "apiKey" && scheme.in === "header")
      .map((scheme) => String(scheme.name).toLowerCase()),
  ]);
  for (const example of operation["x-fern-examples"] ?? [])
    for (const name of Object.keys(example.headers ?? {})) {
      if (
        protectedHeaders.has(name.toLowerCase()) ||
        [...effective.values()].some(
          (parameter) => parameter.in === "header" && parameter.name.toLowerCase() === name.toLowerCase(),
        )
      )
        continue;
      const key = `header:${name}`;
      effective.set(key, { key, name, in: "header", required: false, schema: { type: "string" } });
    }
  const servers = (Array.isArray(document.servers) ? (document.servers as ApiObject[]) : []).map((server) => {
    let url = String(server.url ?? "");
    for (const [name, variable] of Object.entries(objects(server.variables)))
      url = url.replaceAll(`{${name}}`, String(variable.default ?? ""));
    return { url, ...(typeof server.description === "string" ? { description: server.description } : {}) };
  });
  const requirements = operation.security ?? document.security ?? [];
  const securityOptions: RequestSecurityOption[] = (requirements.length ? requirements : [{}]).map((requirement) => {
    const schemes = Object.keys(requirement).map((name) => ({
      name,
      definition: resolveRequestSchema(document, document.components?.securitySchemes?.[name]),
    }));
    return {
      label:
        schemes.map(({ name, definition }) => String(definition.bearerFormat ?? name)).join(" + ") ||
        "No authentication",
      schemes,
      anonymous: !schemes.length,
    };
  });
  if (operation.requestBody) operation.requestBody = resolveRequestSchema(document, operation.requestBody);
  return {
    path,
    method: method.toUpperCase(),
    document,
    operation,
    servers,
    parameters: [...effective.values()],
    securityOptions,
    contentTypes: Object.keys(operation.requestBody?.content ?? {}),
    examples: operation["x-fern-examples"]?.map((example) => example.name) ?? [],
    ...(exampleName ? { exampleName } : {}),
  };
}

export function requestFormFields(model: RequestModel, contentType: string): RequestFormField[] {
  const media = model.operation.requestBody?.content?.[contentType];
  const schema = resolveRequestSchema(model.document, media?.schema);
  const required = new Set(Array.isArray(schema.required) ? (schema.required as string[]) : []);
  return Object.entries(objects(schema.properties)).map(([name, raw]) => {
    const property = resolveRequestSchema(model.document, raw);
    return { name, required: required.has(name), schema: property, binary: property.format === "binary" };
  });
}

/** Example selection resets the payload and its provider header as one source-backed unit. */
export function createRequestDraft(
  model: RequestModel,
  exampleName = model.exampleName,
  requestedContentType?: string,
): RequestDraft {
  const selected = exampleName ? createRequestModel(model.document, model.path, model.method, exampleName) : model;
  const parameterValues: Record<string, RequestValue> = {};
  for (const parameter of selected.parameters) {
    const value = firstExample(parameter) ?? firstExample(parameter.schema) ?? parameter.schema.default;
    parameterValues[parameter.key] = {
      enabled: parameter.required === true || parameter.in === "path" || parameter.schema.default !== undefined,
      value: display(value),
    };
  }
  const namedExample = selected.operation["x-fern-examples"]?.find((example) => example.name === exampleName);
  const exampleContentType = (
    namedExample?.["content-type"] ??
    Object.entries(namedExample?.headers ?? {}).find(([name]) => name.toLowerCase() === "content-type")?.[1]
  )
    ?.split(";")[0]!
    .trim();
  const requested = requestedContentType ?? exampleContentType;
  const contentType =
    requested && selected.contentTypes.includes(requested)
      ? requested
      : selected.contentTypes.includes("application/json")
        ? "application/json"
        : (selected.contentTypes[0] ?? "");
  const media = selected.operation.requestBody?.content?.[contentType];
  const value = media ? (firstExample(media) ?? sample(selected.document, media.schema)) : undefined;
  const formValues: Record<string, RequestValue> = {};
  for (const field of requestFormFields(selected, contentType)) {
    const fieldValue = value && typeof value === "object" ? (value as ApiObject)[field.name] : undefined;
    formValues[field.name] = {
      enabled: field.required || fieldValue !== undefined,
      value: display(fieldValue ?? firstExample(field.schema) ?? field.schema.default),
    };
  }
  return {
    serverUrl: selected.servers[0]?.url ?? "",
    parameterValues,
    securityIndex: 0,
    credentials: {},
    contentType,
    bodyText: value === undefined ? "" : contentType.includes("json") ? JSON.stringify(value, null, 2) : display(value),
    formValues,
    files: {},
  };
}

/** Switch media without changing parameters/authentication. Unsaved values of the old media are reset explicitly. */
export function changeRequestContentType(
  model: RequestModel,
  draft: RequestDraft,
  contentType: string,
  exampleName?: string,
): RequestDraft {
  if (!model.contentTypes.includes(contentType)) return draft;
  const reset = createRequestDraft(model, exampleName, contentType);
  return { ...draft, contentType, bodyText: reset.bodyText, formValues: reset.formValues, files: {} };
}

function validateValue(
  document: OpenApiDocument,
  raw: unknown,
  value: unknown,
  label: string,
  errors: string[],
  depth = 0,
) {
  if (depth > 20) return;
  const schema = resolveRequestSchema(document, raw);
  if (value === null && (schema.nullable === true || (Array.isArray(schema.type) && schema.type.includes("null"))))
    return;
  const alternatives = schema.oneOf ?? schema.anyOf;
  if (Array.isArray(alternatives) && alternatives.length) {
    const matches = alternatives.some((part) => {
      const failures: string[] = [];
      validateValue(document, part, value, label, failures, depth + 1);
      return !failures.length;
    });
    if (!matches) errors.push(`${label} must match one of its documented schemas.`);
    return;
  }
  if (Array.isArray(schema.allOf))
    for (const part of schema.allOf) validateValue(document, part, value, label, errors, depth + 1);
  const types = Array.isArray(schema.type)
    ? schema.type
    : schema.type
      ? [schema.type]
      : schema.properties
        ? ["object"]
        : [];
  if (
    types.length &&
    !types.some((type) =>
      type === "null"
        ? value === null
        : type === "array"
          ? Array.isArray(value)
          : type === "object"
            ? value !== null && typeof value === "object" && !Array.isArray(value)
            : type === "integer"
              ? typeof value === "number" && Number.isInteger(value)
              : typeof value === type,
    )
  ) {
    errors.push(`${label} must be ${types.join(" or ")}.`);
    return;
  }
  if (Array.isArray(schema.enum) && !schema.enum.some((item) => JSON.stringify(item) === JSON.stringify(value)))
    errors.push(`${label} must be one of its documented values.`);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) errors.push(`${label} must be a finite number.`);
    if (typeof schema.minimum === "number" && value < schema.minimum)
      errors.push(`${label} must be at least ${schema.minimum}.`);
    if (typeof schema.maximum === "number" && value > schema.maximum)
      errors.push(`${label} must be at most ${schema.maximum}.`);
  }
  if (typeof value === "string" && typeof schema.minLength === "number" && value.length < schema.minLength)
    errors.push(`${label} must contain at least ${schema.minLength} characters.`);
  if (Array.isArray(value)) {
    if (typeof schema.minItems === "number" && value.length < schema.minItems)
      errors.push(`${label} must contain at least ${schema.minItems} items.`);
    value.forEach((item, index) =>
      validateValue(document, schema.items, item, `${label}[${index}]`, errors, depth + 1),
    );
  } else if (value && typeof value === "object") {
    const values = value as ApiObject;
    const properties = objects(schema.properties);
    for (const name of Array.isArray(schema.required) ? (schema.required as string[]) : []) {
      if (!Object.hasOwn(values, name) && properties[name]?.readOnly !== true)
        errors.push(`${label}.${name} is required.`);
    }
    for (const [name, item] of Object.entries(values))
      if (properties[name]) validateValue(document, properties[name], item, `${label}.${name}`, errors, depth + 1);
  }
}

function parameterValue(model: RequestModel, parameter: RequestParameter, text: string, errors: string[]): unknown {
  const type = parameter.schema.type;
  let value: unknown = text;
  if (type === "array" || type === "object") {
    try {
      value = JSON.parse(text);
    } catch {
      errors.push(`${parameter.name} must be a JSON ${type}.`);
      return undefined;
    }
    if (
      (type === "array" && !Array.isArray(value)) ||
      (type === "object" && (!value || typeof value !== "object" || Array.isArray(value)))
    ) {
      errors.push(`${parameter.name} must be a JSON ${type}.`);
      return undefined;
    }
  } else if (type === "boolean") {
    if (text !== "true" && text !== "false") {
      errors.push(`${parameter.name} must be true or false.`);
      return undefined;
    }
    value = text === "true";
  } else if (type === "number" || type === "integer") {
    if (!text.trim() || !Number.isFinite(Number(text))) {
      errors.push(`${parameter.name} must be a finite number.`);
      return undefined;
    }
    value = Number(text);
  }
  validateValue(model.document, parameter.schema, value, parameter.name, errors);
  return value;
}
const encode = (value: unknown) => encodeURIComponent(String(value));
const primitive = (value: unknown) => (value === null ? "null" : String(value));
function pathValue(parameter: RequestParameter, value: unknown): string {
  const explode = parameter.explode === true;
  const style = parameter.style ?? "simple";
  const entries = value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : undefined;
  const array = Array.isArray(value) ? value.map(encode) : undefined;
  if (style === "matrix") {
    if (entries && explode) return entries.map(([key, item]) => `;${encode(key)}=${encode(item)}`).join("");
    if (array && explode) return array.map((item) => `;${encode(parameter.name)}=${item}`).join("");
    return `;${encode(parameter.name)}=${entries ? entries.flatMap(([key, item]) => [encode(key), encode(item)]).join(",") : (array?.join(",") ?? encode(value))}`;
  }
  const separator = style === "label" && explode ? "." : ",";
  const result = entries
    ? entries
        .map(([key, item]) =>
          explode ? `${encode(key)}=${encode(item)}` : `${encode(key)}${separator}${encode(item)}`,
        )
        .join(separator)
    : (array?.join(separator) ?? encode(value));
  return style === "label" ? `.${result}` : result;
}
function queryValues(parameter: RequestParameter, value: unknown): Array<[string, string]> {
  const style = parameter.style ?? "form";
  const explode = parameter.explode === undefined ? style === "form" : parameter.explode === true;
  if (Array.isArray(value)) {
    if (explode && style === "form") return value.map((item) => [parameter.name, primitive(item)]);
    return [
      [
        parameter.name,
        value.map(primitive).join(style === "spaceDelimited" ? " " : style === "pipeDelimited" ? "|" : ","),
      ],
    ];
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value);
    if (style === "deepObject") return entries.map(([key, item]) => [`${parameter.name}[${key}]`, primitive(item)]);
    if (explode) return entries.map(([key, item]) => [key, primitive(item)]);
    return [[parameter.name, entries.flatMap(([key, item]) => [key, primitive(item)]).join(",")]];
  }
  return [[parameter.name, primitive(value)]];
}
function setHeader(headers: Record<string, string>, name: string, value: string) {
  for (const existing of Object.keys(headers))
    if (existing.toLowerCase() === name.toLowerCase()) delete headers[existing];
  headers[name] = value;
}

/** A single serializer supplies execution and all generated snippets. It never sends a request. */
export function buildRequest(model: RequestModel, draft: RequestDraft): BuiltRequest {
  const errors: string[] = [];
  const headers: Record<string, string> = {};
  const query: Array<[string, string]> = [];
  const cookies: string[] = [];
  let path = model.path;
  for (const parameter of model.parameters) {
    const state = draft.parameterValues[parameter.key];
    if (!state?.enabled) {
      if (parameter.required === true || parameter.in === "path") errors.push(`${parameter.name} is required.`);
      continue;
    }
    if (!state.value && (parameter.required === true || parameter.in === "path")) {
      errors.push(`${parameter.name} is required.`);
      continue;
    }
    const value = parameterValue(model, parameter, state.value, errors);
    if (value === undefined) continue;
    if (parameter.in === "path") path = path.replaceAll(`{${parameter.name}}`, pathValue(parameter, value));
    else if (parameter.in === "query") query.push(...queryValues(parameter, value));
    else if (parameter.in === "header") {
      const formatted = Array.isArray(value)
        ? value.map(primitive).join(",")
        : value && typeof value === "object"
          ? Object.entries(value)
              .map(([name, item]) => (parameter.explode ? `${name}=${primitive(item)}` : `${name},${primitive(item)}`))
              .join(",")
          : primitive(value);
      if (/[\r\n]/.test(formatted)) errors.push(`${parameter.name} cannot contain line breaks.`);
      else setHeader(headers, parameter.name, formatted);
    } else if (parameter.in === "cookie")
      cookies.push(...queryValues(parameter, value).map(([name, item]) => `${encode(name)}=${encode(item)}`));
  }
  if (!model.securityOptions[draft.securityIndex]) errors.push("Choose a documented authentication option.");
  for (const { name, definition } of model.securityOptions[draft.securityIndex]?.schemes ?? []) {
    const credential = (draft.credentials[name] ?? "").trim();
    if (!credential) errors.push(`${String(definition.bearerFormat ?? name)} is required.`);
    if (/[\r\n]/.test(credential)) errors.push("Authentication credentials cannot contain line breaks.");
    // The words the sample shows for a key nobody typed: the spec's own (x-placeholder), else plain ones.
    const placeholder =
      typeof definition["x-placeholder"] === "string" ? definition["x-placeholder"] : definition.bearerFormat === "JWT" ? "YOUR_TOKEN" : "YOUR_API_KEY";
    if (definition.type === "http" && String(definition.scheme).toLowerCase() === "bearer") {
      setHeader(
        headers,
        "Authorization",
        `Bearer ${credential.replace(/^Bearer\s+/i, "") || placeholder}`,
      );
    } else if (definition.type === "apiKey" && typeof definition.name === "string") {
      const value = credential || placeholder;
      if (definition.in === "header") setHeader(headers, definition.name, value);
      else if (definition.in === "query") query.push([definition.name, value]);
      else if (definition.in === "cookie") cookies.push(`${encode(definition.name)}=${encode(value)}`);
    } else if (definition.type === "http" && String(definition.scheme).toLowerCase() === "basic") {
      // btoa accepts the ASCII credential pair required by Basic authentication.
      try {
        setHeader(headers, "Authorization", `Basic ${btoa(credential)}`);
      } catch {
        errors.push("Basic authentication must contain an ASCII username:password pair.");
      }
    } else errors.push(`Authentication scheme ${name} is not supported by the request editor.`);
  }
  if (cookies.length) {
    setHeader(headers, "Cookie", cookies.join("; "));
    errors.push("Cookie parameters cannot be set by browser requests. Copy a generated request to use them.");
  }
  let url = `${draft.serverUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
  try {
    const parsed = new URL(url);
    if (!["https:", "http:"].includes(parsed.protocol) || parsed.username || parsed.password)
      errors.push("Use an HTTP or HTTPS server URL without embedded credentials.");
  } catch {
    errors.push("A valid server URL is required.");
  }
  if (query.length)
    url += `${url.includes("?") ? "&" : "?"}${query.map(([name, value]) => `${encode(name)}=${encode(value)}`).join("&")}`;
  const result: BuiltRequest = { url, method: model.method, headers, bodyKind: "none", errors, formEntries: [] };
  if (["GET", "HEAD"].includes(model.method)) return result;
  const media = model.operation.requestBody?.content?.[draft.contentType];
  if (!media) return result;
  if (draft.contentType === "multipart/form-data" || draft.contentType === "application/x-www-form-urlencoded") {
    const form = new FormData();
    const fields = requestFormFields(model, draft.contentType);
    const fieldNames = new Set(fields.map((field) => field.name));
    for (const field of fields) {
      const state = draft.formValues[field.name];
      if (field.binary) {
        const file = draft.files[field.name];
        if (file && state?.enabled !== false) {
          form.append(field.name, file);
          result.formEntries.push({ name: field.name, value: file, file: true });
        } else if (field.required) errors.push(`${field.name} requires a file.`);
      } else if (state?.enabled) {
        form.append(field.name, state.value);
        result.formEntries.push({ name: field.name, value: state.value, file: false });
        if (field.required && !state.value) errors.push(`${field.name} is required.`);
      } else if (field.required) errors.push(`${field.name} is required.`);
    }
    for (const [name, state] of Object.entries(draft.formValues))
      if (!fieldNames.has(name) && state.enabled) {
        form.append(name, state.value);
        result.formEntries.push({ name, value: state.value, file: false });
      }
    if (draft.contentType === "multipart/form-data") {
      // The browser supplies the boundary. A source/header override must not remove it.
      for (const name of Object.keys(headers)) if (name.toLowerCase() === "content-type") delete headers[name];
      result.bodyKind = "multipart";
      result.body = form;
    } else {
      result.bodyKind = "urlencoded";
      result.body = new URLSearchParams(
        result.formEntries.map((entry) => [entry.name, String(entry.value)]),
      ).toString();
      result.textBody = result.body as string;
      setHeader(headers, "Content-Type", draft.contentType);
    }
  } else if (draft.bodyText.trim()) {
    result.bodyKind = draft.contentType.includes("json") ? "json" : "text";
    if (result.bodyKind === "json") {
      try {
        const value: unknown = JSON.parse(draft.bodyText);
        validateValue(model.document, media.schema, value, "Request body", errors);
      } catch {
        errors.push("Request body must be valid JSON.");
      }
    }
    result.body = draft.bodyText;
    result.textBody = draft.bodyText;
    setHeader(headers, "Content-Type", draft.contentType);
  } else if (model.operation.requestBody?.required === true) errors.push("Request body is required.");
  return result;
}

const quoteShell = (value: string) => `'${value.replaceAll("'", "'\\''")}'`;
const quotePython = (value: string) => JSON.stringify(value);

export function buildRequestSnippets(request: BuiltRequest): { curl: string; javascript: string; python: string } {
  const curl = [`curl --request ${request.method} ${quoteShell(request.url)}`];
  for (const [name, value] of Object.entries(request.headers)) curl.push(`--header ${quoteShell(`${name}: ${value}`)}`);
  if (request.bodyKind === "multipart")
    for (const entry of request.formEntries) {
      // Quoted multipart values preserve filenames containing spaces and delimiter characters.
      const value = entry.file
        ? `@"${(entry.value as File).name.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"${(entry.value as File).type ? `;type=${(entry.value as File).type}` : ""}`
        : String(entry.value);
      curl.push(`${entry.file ? "--form" : "--form-string"} ${quoteShell(`${entry.name}=${value}`)}`);
    }
  else if (request.textBody !== undefined) curl.push(`--data-raw ${quoteShell(request.textBody)}`);
  const javascript: string[] = [];
  const files = request.formEntries.filter((entry) => entry.file);
  if (files.length) javascript.push('import { readFile } from "node:fs/promises";', "");
  if (request.bodyKind === "multipart") {
    javascript.push("const body = new FormData();");
    for (const entry of request.formEntries)
      javascript.push(
        entry.file
          ? `body.append(${JSON.stringify(entry.name)}, new Blob([await readFile(${JSON.stringify((entry.value as File).name)})], { type: ${JSON.stringify((entry.value as File).type || "application/octet-stream")} }), ${JSON.stringify((entry.value as File).name)});`
          : `body.append(${JSON.stringify(entry.name)}, ${JSON.stringify(String(entry.value))});`,
      );
  }
  javascript.push(
    `const response = await fetch(${JSON.stringify(request.url)}, {`,
    `  method: ${JSON.stringify(request.method)},`,
    `  headers: ${JSON.stringify(request.headers, null, 2).replaceAll("\n", "\n  ")},`,
  );
  if (request.bodyKind === "multipart") javascript.push("  body,");
  else if (request.textBody !== undefined) javascript.push(`  body: ${JSON.stringify(request.textBody)},`);
  javascript.push("});", "console.log(response.status);", "console.log(await response.text());");
  const python = ["import requests", "", `headers = ${JSON.stringify(request.headers, null, 2)}`];
  if (request.bodyKind === "multipart") {
    python.push(
      `files = {${request.formEntries.map((entry) => (entry.file ? `${quotePython(entry.name)}: (${quotePython((entry.value as File).name)}, open(${quotePython((entry.value as File).name)}, "rb"), ${quotePython((entry.value as File).type || "application/octet-stream")})` : `${quotePython(entry.name)}: (None, ${quotePython(String(entry.value))})`)).join(", ")}}`,
    );
  }
  python.push(
    `response = requests.request(${quotePython(request.method)}, ${quotePython(request.url)},`,
    "    headers=headers,",
    ...(request.bodyKind === "multipart"
      ? ["    files=files,"]
      : request.textBody !== undefined
        ? [`    data=${quotePython(request.textBody)}.encode("utf-8"),`]
        : []),
    ")",
    "print(response.status_code)",
    "print(response.text)",
  );
  if (files.length)
    python.push("for item in files.values():", '    if hasattr(item[1], "close"):', "        item[1].close()");
  return { curl: curl.join(" \\\n  "), javascript: javascript.join("\n"), python: python.join("\n") };
}
