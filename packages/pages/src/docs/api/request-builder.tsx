"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Accordion,
  Badge,
  Button,
  Callout,
  Checkbox,
  Code,
  CodeBlock,
  CodeGroup,
  Field,
  FileButton,
  List,
  Method,
  Row,
  Segmented,
  Select,
  Stack,
  Tabs,
  Text,
  type HttpMethod,
} from "../../index";
import { BodyFields } from "./body-fields";
import { Lead } from "./lead";
import {
  buildRequest,
  buildRequestSnippets,
  changeRequestContentType,
  createRequestDraft,
  createRequestModel,
  requestFormFields,
  type RequestDraft,
  type RequestModel,
  type RequestValue,
} from "./request";

type Reply = {
  status: number;
  statusText: string;
  headers: string;
  body: string;
  running: boolean;
  error?: string;
  download?: string;
  bytes?: number;
  kind?: string;
};

const LIMIT = 1024 * 1024;
const secret = (name: string) => /^(?:authorization|x-(?:goog-|openrouter-)?api-key)$/i.test(name);
const PLACES = [
  ["path", "Path parameters"],
  ["query", "Query parameters"],
  ["header", "Headers"],
  ["cookie", "Cookies"],
] as const;

/** A part of the form under its name. */
function Group({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <Stack gap={16}>
      <Text as="h3" size="body">
        {name}
      </Text>
      {children}
    </Stack>
  );
}

export type ApiExample = { name: string; code: string };

/**
 * The panel beside an endpoint's reference, as the legacy docs have it: the endpoint, then Request (fill it in),
 * Code (the request as you filled it) and Response (the answer, or an example until one is sent), with Send request
 * held at the panel's foot. The request rules are the legacy docs' own (request-model.ts); every control is Interspan's.
 */
export function RequestBuilder({ model: first, responses }: { model: RequestModel; responses: ApiExample[] }) {
  const [view, setView] = useState("Request");
  const [example, setExample] = useState(first.examples[0] ?? "");
  const model = useMemo(() => createRequestModel(first.document, first.path, first.method, example), [first, example]);
  const [draft, setDraft] = useState<RequestDraft>(() => createRequestDraft(first, first.examples[0]));
  const [reply, setReply] = useState<Reply | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  // A JSON body is filled in field by field, or written whole. Fields that do not parse yet hold the request back.
  const [editor, setEditor] = useState("Fields");
  const [fieldErrors, setFieldErrors] = useState<string[]>([]);
  const [revision, setRevision] = useState(0);
  const controller = useRef<AbortController | null>(null);
  const download = useRef<string | null>(null);
  const request = useMemo(() => buildRequest(model, draft), [model, draft]);
  const snippets = useMemo(() => buildRequestSnippets(request), [request]);
  const fields = requestFormFields(model, draft.contentType);
  const auth = model.securityOptions[draft.securityIndex];
  const isJson = draft.contentType === "application/json" && fields.length > 0;

  useEffect(
    () => () => {
      controller.current?.abort();
      if (download.current) URL.revokeObjectURL(download.current);
    },
    [],
  );

  const patch = (next: Partial<RequestDraft>) => {
    setDraft((current) => ({ ...current, ...next }));
    setErrors([]);
  };
  const parameter = (key: string, value: Partial<RequestValue>) =>
    patch({
      parameterValues: { ...draft.parameterValues, [key]: { ...draft.parameterValues[key], ...value } as RequestValue },
    });
  const formValue = (key: string, value: Partial<RequestValue>) =>
    patch({ formValues: { ...draft.formValues, [key]: { ...draft.formValues[key], ...value } as RequestValue } });
  function reset(name = example) {
    const next = createRequestModel(first.document, first.path, first.method, name);
    setExample(name);
    setDraft((current) => ({
      ...createRequestDraft(next),
      credentials: current.credentials,
      securityIndex: current.securityIndex,
    }));
    setErrors([]);
    setFieldErrors([]);
    setRevision((current) => current + 1);
  }

  async function send() {
    const byField = isJson && editor === "Fields" ? fieldErrors : [];
    if (byField.length || request.errors.length) {
      setErrors([...byField, ...request.errors]);
      setView("Request");
      return;
    }
    controller.current?.abort();
    if (download.current) {
      URL.revokeObjectURL(download.current);
      download.current = null;
    }
    const abort = new AbortController();
    controller.current = abort;
    setErrors([]);
    setView("Response");
    setReply({ status: 0, statusText: "", headers: "", body: "", running: true });
    try {
      // Standard headers reach the API directly. Provider-specific headers go through the docs' same-origin relay.
      const relay = Object.keys(request.headers).some(
        (name) => !["accept", "accept-language", "authorization", "content-type"].includes(name.toLowerCase()),
      );
      const result = await fetch(relay ? "/docs/_api-request" : request.url, {
        method: request.method,
        headers: relay ? { ...request.headers, "X-Respan-Request-Url": request.url } : request.headers,
        body: request.body,
        signal: abort.signal,
        credentials: relay ? "same-origin" : "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
      });
      const kind = result.headers.get("content-type") ?? "";
      const info = {
        status: result.status,
        statusText: result.statusText,
        headers: [...result.headers].map(([name, value]) => `${name}: ${value}`).join("\n"),
        kind,
        running: false,
      };
      if (kind && !/json|text|xml|javascript|x-www-form-urlencoded/.test(kind)) {
        const blob = await result.blob();
        if (controller.current !== abort) return;
        download.current = URL.createObjectURL(blob);
        setReply({ ...info, body: "", bytes: blob.size, download: download.current });
        return;
      }
      const reader = result.body?.getReader();
      const decoder = new TextDecoder();
      let body = "",
        bytes = 0;
      while (reader) {
        const chunk = await reader.read();
        if (chunk.done) break;
        bytes += chunk.value.byteLength;
        body += decoder.decode(chunk.value, { stream: true });
        if (bytes > LIMIT) {
          await reader.cancel();
          body = body.slice(0, LIMIT) + "\n\n[Response display stopped at 1 MiB]";
          break;
        }
        if (controller.current !== abort) return;
        setReply({ ...info, body, running: true });
      }
      if (controller.current !== abort) return;
      if (/json/.test(kind)) {
        try {
          body = JSON.stringify(JSON.parse(body), null, 2);
        } catch {
          /* Streaming and non-JSON bytes stay as sent. */
        }
      }
      setReply({ ...info, body: body || "(empty response)" });
    } catch (error) {
      if (controller.current !== abort) return;
      setReply({
        status: 0,
        statusText: "",
        headers: "",
        body: "",
        running: false,
        error: abort.signal.aborted
          ? "Request canceled."
          : error instanceof TypeError
            ? "Could not reach the API. Check the server address and your network."
            : error instanceof Error
              ? error.message
              : "Request failed.",
      });
    } finally {
      if (controller.current === abort) controller.current = null;
    }
  }

  const requestView = (
    <Stack gap={24}>
      {model.examples.length > 0 ? (
        <Select
          fill
          label="Example"
          name="example"
          value={example}
          onChange={reset}
          options={model.examples.map((name) => ({ value: name, label: name }))}
        />
      ) : null}
      {model.servers.length > 1 ? (
        <Select
          fill
          label="Server"
          name="server"
          value={draft.serverUrl}
          onChange={(serverUrl) => patch({ serverUrl })}
          options={model.servers.map((server) => ({ value: server.url, label: server.url }))}
        />
      ) : null}
      <Group name="Authentication">
        {model.securityOptions.length > 1 ? (
          <Select
            fill
            label="Method"
            name="auth"
            value={String(draft.securityIndex)}
            onChange={(value) => patch({ securityIndex: Number(value) })}
            options={model.securityOptions.map((option, index) => ({ value: String(index), label: option.label }))}
          />
        ) : null}
        {auth?.anonymous ? (
          <Text tone="secondary">
            {model.parameters.some((value) => value.in === "header" && secret(value.name))
              ? "Enter your API key in the headers below."
              : "No authentication required."}
          </Text>
        ) : (
          auth?.schemes.map(({ name, definition }) => {
            // A bearer token is written after the word the header sends before it, so a pasted "Bearer …" drops its own.
            const bearer = definition.type === "http" && String(definition.scheme).toLowerCase() === "bearer";
            const field = (
              <Field
                fill
                type="password"
                autoComplete="off"
                mono
                label={String(definition.bearerFormat ?? name)}
                name={`auth-${name}`}
                value={draft.credentials[name] ?? ""}
                onChange={(value) =>
                  patch({
                    credentials: { ...draft.credentials, [name]: bearer ? value.replace(/^\s*Bearer\s+/i, "") : value },
                  })
                }
              />
            );
            return bearer ? (
              <Lead key={name} words="Bearer">
                {field}
              </Lead>
            ) : (
              <div key={name}>{field}</div>
            );
          })
        )}
      </Group>
      {PLACES.map(([place, name]) => {
        const parameters = model.parameters.filter((value) => value.in === place);
        if (!parameters.length) return null;
        return (
          <Group key={place} name={name}>
            {parameters.map((value) => {
              const current = draft.parameterValues[value.key];
              const options = Array.isArray(value.schema.enum)
                ? value.schema.enum.map((option) => ({ value: String(option), label: String(option) }))
                : null;
              const control = options ? (
                <Select
                  fill
                  label={value.name}
                  name={value.key}
                  required={value.required === true}
                  placeholder="Select a value"
                  value={current?.value ?? ""}
                  onChange={(next) => parameter(value.key, { value: next, enabled: true })}
                  options={options}
                />
              ) : (
                <Field
                  fill
                  mono
                  label={value.name}
                  name={value.key}
                  required={value.required === true}
                  type={place === "header" && secret(value.name) ? "password" : "text"}
                  autoComplete="off"
                  placeholder={String(value.schema.type ?? "string")}
                  value={current?.value ?? ""}
                  onChange={(next) => parameter(value.key, { value: next, enabled: true })}
                />
              );
              if (value.required === true) return <div key={value.key}>{control}</div>;
              // An optional parameter keeps its field in place; Include says whether it is sent, and filling it in includes it.
              return (
                <div key={value.key} className="interspan-docs-param">
                  {control}
                  <Checkbox
                    label="Include"
                    name={`include-${value.key}`}
                    checked={current?.enabled ?? false}
                    onChange={(enabled) => parameter(value.key, { enabled })}
                  />
                </div>
              );
            })}
          </Group>
        );
      })}
      {model.contentTypes.length > 0 ? (
        <Group name="Request body">
          {model.contentTypes.length > 1 ? (
            <Select
              fill
              label="Content type"
              name="content-type"
              value={draft.contentType}
              onChange={(type) => patch(changeRequestContentType(model, draft, type, example))}
              options={model.contentTypes.map((type) => ({ value: type, label: type }))}
            />
          ) : null}
          {draft.contentType.includes("form") ? (
            fields.map((field) =>
              field.binary ? (
                <Row key={field.name} gap={16}>
                  <FileButton
                    size="small"
                    variant="secondary"
                    accept=""
                    onFiles={(files) => patch({ files: { ...draft.files, [field.name]: files[0] } })}
                  >{`Choose ${field.name}`}</FileButton>
                  <Text as="span" size="label" tone="secondary">
                    {draft.files[field.name]?.name ?? "No file chosen"}
                  </Text>
                </Row>
              ) : (
                <div key={field.name} className={field.required ? undefined : "interspan-docs-param"}>
                  <Field
                    fill
                    mono
                    label={field.name}
                    name={`body-${field.name}`}
                    required={field.required}
                    value={draft.formValues[field.name]?.value ?? ""}
                    onChange={(value) => formValue(field.name, { value, enabled: true })}
                  />
                  {field.required ? null : (
                    <Checkbox
                      label="Include"
                      name={`include-body-${field.name}`}
                      checked={draft.formValues[field.name]?.enabled ?? false}
                      onChange={(enabled) => formValue(field.name, { enabled })}
                    />
                  )}
                </div>
              ),
            )
          ) : (
            <>
              {isJson ? (
                <div>
                  <Segmented
                    label="Request body editor"
                    value={editor}
                    onChange={setEditor}
                    options={[
                      { value: "Fields", label: "Fields" },
                      { value: "JSON", label: "JSON" },
                    ]}
                  />
                </div>
              ) : null}
              {isJson && editor === "Fields" ? (
                <BodyFields
                  key={`${example}:${revision}`}
                  model={model}
                  text={draft.bodyText}
                  onChange={(bodyText) => patch({ bodyText })}
                  onErrors={setFieldErrors}
                />
              ) : (
                <Field
                  fill
                  multiline
                  mono
                  label={draft.contentType}
                  name="body"
                  value={draft.bodyText}
                  onChange={(bodyText) => patch({ bodyText })}
                />
              )}
            </>
          )}
        </Group>
      ) : null}
      {errors.length > 0 ? (
        <Callout tone="error">
          <List variant="bullet" items={errors} />
        </Callout>
      ) : null}
    </Stack>
  );
  const codeView = (
    <CodeGroup
      label="Request code"
      syncKey="request-code"
      items={[
        { name: "cURL", code: snippets.curl },
        { name: "JavaScript", code: snippets.javascript },
        { name: "Python", code: snippets.python },
      ]}
    />
  );
  const responseView = reply ? (
    <Stack gap={16}>
      {reply.status > 0 ? (
        <Text>
          <Badge
            mono
            tone={reply.status >= 200 && reply.status < 300 ? "success" : reply.status >= 400 ? "error" : "neutral"}
          >
            {`${reply.status} ${reply.statusText}`.trim()}
          </Badge>
        </Text>
      ) : null}
      {reply.running ? <Text tone="secondary">Receiving…</Text> : null}
      {reply.error ? (
        <Callout tone="error">
          <Text>{reply.error}</Text>
        </Callout>
      ) : null}
      {reply.download ? (
        <Row gap={16}>
          <Text as="span" tone="secondary">{`${reply.kind} · ${reply.bytes} bytes`}</Text>
          <Button href={reply.download}>Download response</Button>
        </Row>
      ) : reply.body ? (
        <CodeBlock code={reply.body} />
      ) : null}
      {reply.headers ? (
        <Accordion items={[{ name: "Response headers", content: <CodeBlock code={reply.headers} /> }]} />
      ) : null}
    </Stack>
  ) : (
    <Stack gap={8}>
      <Text as="div" size="label" tone="secondary">
        Example
      </Text>
      {responses.length > 1 ? (
        <CodeGroup label="Response example" items={responses} />
      ) : responses.length === 1 ? (
        <CodeBlock code={responses[0]!.code} title={responses[0]!.name} />
      ) : (
        <Text tone="secondary">Send a request to see the response.</Text>
      )}
    </Stack>
  );

  return (
    <div className="interspan-docs-panel">
      <div className="interspan-docs-panel-head">
        <Method method={first.method.toUpperCase() as HttpMethod} />
        <Code>{first.path}</Code>
      </div>
      <div className="interspan-docs-panel-body">
        <Tabs
          label="Request"
          variant="line"
          value={view}
          onValueChange={setView}
          tabs={[
            { name: "Request", content: requestView },
            { name: "Code", content: codeView },
            { name: "Response", content: responseView },
          ]}
        />
      </div>
      <div className="interspan-docs-panel-foot">
        <Button variant="primary" disabled={reply?.running} onClick={() => void send()}>
          Send request
        </Button>
        {reply?.running ? (
          <Button onClick={() => controller.current?.abort()}>Cancel</Button>
        ) : (
          <Button
            onClick={() => {
              reset();
              setReply(null);
              setView("Request");
            }}
          >
            Reset request
          </Button>
        )}
      </div>
    </div>
  );
}
