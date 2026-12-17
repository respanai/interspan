"use client";

import { useRef, useState } from "react";
import { Checkbox, Field, Select, Stack, Text } from "../../index";
import { requestFormFields, resolveRequestSchema, type RequestFormField, type RequestModel } from "./request";
import type { ApiObject } from "./operation";

const has = (body: ApiObject, name: string) => Object.prototype.hasOwnProperty.call(body, name);
const without = <T,>(from: Record<string, T>, name: string) =>
  Object.fromEntries(Object.entries(from).filter(([key]) => key !== name)) as Record<string, T>;
const kindOf = (value: unknown) => (value === null ? "null" : Array.isArray(value) ? "array" : typeof value);
const isText = (schema: ApiObject) => schema.type === "string";
const isMany = (schema: ApiObject, value: unknown) =>
  (typeof value === "object" && value !== null) ||
  schema.type === "object" ||
  schema.type === "array" ||
  !!(schema.oneOf || schema.anyOf || schema.allOf);

/** A value as it is written in its field: a string as itself, anything else as JSON. */
function written(value: unknown, schema: ApiObject) {
  if (value === null) return "null";
  return isText(schema) ? String(value ?? "") : (JSON.stringify(value, null, 2) ?? "");
}

/** What a field holds when it is first added: the schema's example, its default, or an empty value of its type. */
function first(schema: ApiObject): unknown {
  if (schema.example !== undefined) return schema.example;
  if (schema.default !== undefined) {
    if (
      typeof schema.default === "string" &&
      ["boolean", "integer", "number", "array", "object"].includes(String(schema.type))
    ) {
      try {
        return JSON.parse(schema.default);
      } catch {
        /* An empty value of the type follows. */
      }
    } else return schema.default;
  }
  if (Array.isArray(schema.enum)) return schema.enum[0];
  if (schema.type === "array") return [];
  if (schema.type === "object" || schema.properties) return {};
  if (schema.type === "boolean") return false;
  if (schema.type === "number" || schema.type === "integer") return 0;
  return "";
}

/** One property's control: a choice for an enum or a boolean, lines for an object or a list, one line for the rest. */
function Property({
  field,
  value,
  error,
  onChange,
  onError,
}: {
  field: RequestFormField;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
  onError: (message: string) => void;
}) {
  const { name, schema, required } = field;
  const canonical = written(value, schema);
  const [text, setText] = useState(canonical);
  const [seen, setSeen] = useState(canonical);
  // What is being typed stays as typed while it is not yet valid; a value changed elsewhere (the JSON view) replaces it.
  if (canonical !== seen) {
    setSeen(canonical);
    if (!error) setText(canonical);
  }

  function update(next: string) {
    setText(next);
    if (isText(schema)) {
      onError("");
      onChange(next);
      return;
    }
    try {
      const parsed: unknown = JSON.parse(next);
      setSeen(written(parsed, schema));
      onError("");
      onChange(parsed);
    } catch {
      onError(`Enter valid ${String(schema.type ?? "JSON")}`);
    }
  }

  const choices = Array.isArray(schema.enum)
    ? schema.enum.map(String)
    : schema.type === "boolean"
      ? ["true", "false", ...(schema.nullable === true ? ["null"] : [])]
      : null;
  if (choices)
    return (
      <Select
        fill
        label={name}
        name={`body-${name}`}
        required={required}
        value={isText(schema) ? String(value ?? "") : canonical}
        onChange={(next) => {
          onError("");
          onChange(isText(schema) ? next : JSON.parse(next));
        }}
        options={choices.map((choice) => ({ value: choice, label: choice }))}
      />
    );
  return isMany(schema, value) ? (
    <Field
      fill
      multiline
      mono
      label={name}
      name={`body-${name}`}
      required={required}
      error={error}
      value={text}
      onChange={update}
    />
  ) : (
    <Field
      fill
      mono
      label={name}
      name={`body-${name}`}
      required={required}
      error={error}
      placeholder={String(schema.type ?? "string")}
      value={text}
      onChange={update}
    />
  );
}

/**
 * A JSON body as one field per property, the way the path, query and header parameters are filled in. A required
 * property is always sent; an optional one keeps its field and Include says whether it is sent, and writing in it
 * includes it. The body's text stays the one source: this reads it and writes it back, so the JSON view shows the same.
 */
export function BodyFields({
  model,
  text,
  onChange,
  onErrors,
}: {
  model: RequestModel;
  text: string;
  onChange: (text: string) => void;
  onErrors: (messages: string[]) => void;
}) {
  // Optional properties shown without being sent, with what was last written in them.
  const [held, setHeld] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const latest = useRef(errors);

  let body: ApiObject;
  try {
    body = JSON.parse(text) as ApiObject;
  } catch {
    return <Text tone="secondary">Switch to JSON to correct the request body.</Text>;
  }
  if (!body || typeof body !== "object" || Array.isArray(body))
    return <Text tone="secondary">Use JSON to edit this request body.</Text>;

  const known = requestFormFields(model, "application/json");
  const schema = resolveRequestSchema(
    model.document,
    model.operation.requestBody?.content?.["application/json"]?.schema,
  );
  const names = new Set(known.map((field) => field.name));
  // A body may carry properties the schema does not name unless it forbids them: each gets a field by its value's type.
  const extra: RequestFormField[] =
    schema.additionalProperties === false
      ? []
      : [...new Set([...Object.keys(body), ...Object.keys(held)])]
          .filter((name) => !names.has(name))
          .map((name) => ({
            name,
            required: false,
            schema: { type: kindOf(has(body, name) ? body[name] : held[name]) },
            binary: false,
          }));
  const shown = [
    ...known.filter((field) => field.required || has(body, field.name) || has(held, field.name)),
    ...extra,
  ];
  const more = known.filter((field) => !field.required && !has(body, field.name) && !has(held, field.name));

  const write = (next: ApiObject) => onChange(JSON.stringify(next, null, 2));
  function fail(name: string, message: string) {
    const next = message ? { ...latest.current, [name]: message } : without(latest.current, name);
    latest.current = next;
    setErrors(next);
    onErrors(Object.entries(next).map(([key, value]) => `${key}: ${value}.`));
  }
  function send(name: string, value: unknown) {
    if (has(held, name)) setHeld((current) => without(current, name));
    write({ ...body, [name]: value });
  }
  function include(field: RequestFormField, on: boolean) {
    if (on) {
      send(field.name, has(held, field.name) ? held[field.name] : first(field.schema));
      return;
    }
    setHeld((current) => ({ ...current, [field.name]: body[field.name] }));
    fail(field.name, "");
    write(without(body, field.name));
  }

  return (
    <Stack gap={16}>
      {shown.map((field) => {
        const sent = has(body, field.name);
        const control = (
          <Property
            field={field}
            value={sent ? body[field.name] : held[field.name]}
            error={errors[field.name]}
            onChange={(value) => send(field.name, value)}
            onError={(message) => fail(field.name, message)}
          />
        );
        return field.required ? (
          <div key={field.name}>{control}</div>
        ) : (
          <div key={field.name} className="interspan-docs-param">
            {control}
            <Checkbox
              label="Include"
              name={`include-body-${field.name}`}
              checked={sent}
              onChange={(on) => include(field, on)}
            />
          </div>
        );
      })}
      {more.length > 0 ? (
        <Select
          fill
          label="Add a field"
          name="body-add"
          placeholder="Choose a field"
          value=""
          onChange={(name) => {
            const field = more.find((item) => item.name === name);
            if (field) send(field.name, first(field.schema));
          }}
          options={more.map((field) => ({ value: field.name, label: field.name }))}
        />
      ) : null}
    </Stack>
  );
}
