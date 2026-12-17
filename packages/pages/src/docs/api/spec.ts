import type { OpenApiDocument } from "./operation";

type Json = Record<string, unknown>;
const token = (value: string) => value.replace(/~1/g, "/").replace(/~0/g, "~");

function resolvePointer(spec: OpenApiDocument, ref: string): unknown {
  if (!ref.startsWith("#/")) throw new Error(`External OpenAPI reference is not supported: ${ref}`);
  const value = ref
    .slice(2)
    .split("/")
    .reduce<unknown>((current, key) => (current as Json | undefined)?.[token(key)], spec);
  if (value === undefined) throw new Error(`Unresolved OpenAPI reference: ${ref}`);
  return value;
}

/** The components that some parts of a spec name, and those they name in turn: what one endpoint's page needs of the spec. */
export function referencedComponents(
  spec: OpenApiDocument,
  values: unknown[],
  security: Record<string, string[]>[] = [],
) {
  const components = (spec.components ?? {}) as Record<string, Json>;
  const refs = new Set<string>();
  const parts = (ref: string) => {
    const [group, category, name, ...tail] = ref.slice(2).split("/").map(token);
    if (group !== "components" || !category || !name)
      throw new Error(`OpenAPI reference is outside components: ${ref}`);
    return { category, name, tail };
  };
  function visit(value: unknown) {
    if (!value || typeof value !== "object") return;
    const ref = (value as { $ref?: string }).$ref;
    if (ref && !refs.has(ref)) {
      const target = resolvePointer(spec, ref);
      refs.add(ref);
      visit(target);
      const { category, name, tail } = parts(ref);
      if (tail.length) visit(components[category]?.[name]);
    }
    for (const child of Object.values(value)) visit(child);
  }
  values.forEach(visit);
  for (const requirement of security)
    for (const name of Object.keys(requirement)) {
      const ref = "#/components/securitySchemes/" + name.replace(/~/g, "~0").replace(/\//g, "~1");
      if (!refs.has(ref)) {
        refs.add(ref);
        visit(resolvePointer(spec, ref));
      }
    }
  const picked: Record<string, Json> = {};
  for (const ref of [...refs].sort()) {
    const { category, name, tail } = parts(ref);
    picked[category] ??= {};
    // The whole component, even when a reference names a field inside it.
    picked[category][name] = components[category]?.[name];
    if (tail.length) visit(picked[category][name]);
  }
  return picked;
}
