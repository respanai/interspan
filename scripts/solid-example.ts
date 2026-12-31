// Writes a React example as SolidJS, so the docs show both from one file. Interspan's components and props are the same
// in both; what differs is how a file holds state. The rewrite is by scope, not by text, and keeps the author's layout:
//
//   useState(x)                       createSignal(x), and every read of the value is a call: open()
//   const total = rows.length         const total = () => rows().length, when it reads state, so it follows it
//   useRef, useEffect                 let, and createEffect or onMount with onCleanup
//   {rows.map((row) => <Row />)}      <For each={rows()}>
//   an async component                createResource
//   const icon = <svg />               const icon = () => <svg />, as an element is one node
//   key, className, "use client"      gone, class, gone
//   interspan/pages, /charts, …       @interspan/solid, /charts, …
//
// What it cannot write it reports, and that example gets its own file in site/solid.
import babel from "@babel/core";
import type { NodePath, types } from "@babel/core";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const { traverse } = babel;
const t = babel.types;

const PACKAGES: Record<string, string> = {
  "interspan/pages": "@interspan/solid",
  "interspan/charts": "@interspan/solid/charts",
  "interspan/highlight": "@interspan/solid/highlight",
  "interspan/diagram": "@interspan/solid/diagram",
  "interspan/pages/tokens": "@interspan/solid/tokens",
};
const ATTRIBUTES: Record<string, string> = { className: "class", htmlFor: "for", strokeWidth: "stroke-width", strokeLinecap: "stroke-linecap", strokeLinejoin: "stroke-linejoin", fillRule: "fill-rule", clipRule: "clip-rule", dateTime: "datetime", srcSet: "srcset", tabIndex: "tabindex", playsInline: "playsinline", autoPlay: "autoplay", autoFocus: "autofocus" };

/** The package's hooks, as the SolidJS one names them. */
const HOOKS: Record<string, string> = { useCopy: "createCopy", useMode: "createMode", useModeChoice: "createModeChoice", useMono: "createMono", useTheme: "createTheme" };
const UNITLESS = new Set(["flex", "flexGrow", "flexShrink", "fontWeight", "gridColumn", "gridRow", "lineHeight", "opacity", "order", "zIndex"]);

type Edit = { start: number; end: number; text: string };

/** Whether a read stands where a check of the same value has already passed: x && x.y, x ? x.y : null, x === null ? … : x.y. */
function isChecked(ref: NodePath, name: string): boolean {
  const parent = ref.parentPath;
  const isUsed =
    parent?.isMemberExpression() || parent?.isJSXExpressionContainer() || parent?.isCallExpression() || (parent?.isBinaryExpression() && ["+", "-", "*", "/", "<", ">", "<=", ">="].includes(parent.node.operator));
  if (!isUsed) return false;
  const tests = (node: types.Node | null | undefined): boolean =>
    t.isIdentifier(node, { name }) || (t.isBinaryExpression(node) && t.isIdentifier(node.left, { name })) || (t.isLogicalExpression(node) && (tests(node.left) || tests(node.right)));
  for (let at: NodePath | null = ref; at?.parentPath; at = at.parentPath) {
    const parent = at.parentPath;
    if (parent.isConditionalExpression() && at.key !== "test" && tests(parent.node.test)) return true;
    if (parent.isLogicalExpression({ operator: "&&" }) && at.key === "right" && tests(parent.node.left)) return true;
  }
  return false;
}

/** Where a value starts, with the parentheses around it. */
const startOf = (node: types.Node) => (typeof node.extra?.parenStart === "number" ? node.extra.parenStart : node.start);

export function toSolid(source: string): { code: string; problems: string[] } {
  const ast = babel.parseSync(source, { filename: "example.tsx", babelrc: false, configFile: false, presets: [[require.resolve("@babel/preset-typescript"), {}]] });
  if (!ast) throw new Error("not parsed");
  const edits: Edit[] = [];
  const problems: string[] = [];
  const solid = new Set<string>();
  const replace = (node: { start?: number | null; end?: number | null }, text: string) => edits.push({ start: node.start ?? 0, end: node.end ?? 0, text });
  const insert = (at: number | null | undefined, text: string) => edits.push({ start: at ?? 0, end: at ?? 0, text });
  const line = (node: { loc?: { start: { line: number } } | null }) => node.loc?.start.line ?? 0;

  // A read of a value that is now a function: open → open(), { open } → { open: open() }.
  const called = new Set<unknown>();
  const callReads = (path: NodePath, name: string) => {
    for (const ref of path.scope.getBinding(name)?.referencePaths ?? []) {
      // A key and an effect's list are not written, so a read in one is not either.
      const isDropped = ref.findParent((p) => (p.isJSXAttribute() && p.node.name.name === "key") || (p.isArrayExpression() && p.key === 1 && t.isCallExpression(p.parent) && t.isIdentifier(p.parent.callee, { name: "useEffect" })));
      if (called.has(ref.node) || isDropped) continue;
      called.add(ref.node);
      if (ref.parentPath?.isObjectProperty({ shorthand: true })) insert(ref.node.end, `: ${name}()`);
      // Inside `row && row.name` the types know row is there; row() is a new call to them, so it says so itself.
      else if (isChecked(ref, name)) insert(ref.node.end, "()!");
      else insert(ref.node.end, "()");
    }
  };
  const reactive = new Set<unknown>();
  const drawn = new Set<unknown>();

  // const box = useRef<HTMLDivElement>(null) → let box: HTMLDivElement | undefined, and box.current → box.
  const ref = (path: NodePath<types.CallExpression>) => {
    const declaration = path.parentPath.parentPath;
    const id = path.parentPath.isVariableDeclarator() ? path.parentPath.node.id : null;
    if (!declaration?.isVariableDeclaration() || !t.isIdentifier(id)) return void problems.push(`line ${line(path.node)}: useRef`);
    const type = path.node.typeParameters;
    const of = t.isTSTypeParameterInstantiation(type) ? source.slice(type.params[0]?.start ?? 0, type.params[0]?.end ?? 0) : "";
    const first = path.node.arguments[0];
    const held = t.isNullLiteral(first) || !first ? "" : ` = ${source.slice(first.start ?? 0, first.end ?? 0)}`;
    replace(declaration.node, `let ${id.name}${of ? `: ${of}${held ? "" : " | undefined"}` : ""}${held};`);
    for (const use of path.scope.getBinding(id.name)?.referencePaths ?? []) {
      const parent = use.parentPath;
      if (parent?.isMemberExpression()) replace(parent.node, id.name);
      // A component takes a function for its ref; an element takes the variable.
      else if (parent?.isJSXExpressionContainer() && t.isJSXAttribute(parent.parent) && parent.parent.name.name !== "ref") replace(use.node, `(el) => (${id.name} = el)`);
    }
  };
  // An effect with nothing to follow runs once, on mount; one with a list follows what it reads. What it returns is its cleanup.
  const effect = (path: NodePath<types.CallExpression>) => {
    const [run, follows] = path.node.arguments;
    if (!t.isArrowFunctionExpression(run) || !t.isArrayExpression(follows)) return void problems.push(`line ${line(path.node)}: useEffect`);
    const name = follows.elements.length ? "createEffect" : "onMount";
    solid.add(name);
    replace(path.node.callee, name);
    edits.push({ start: run.end ?? 0, end: follows.end ?? 0, text: "" });
    for (const step of t.isBlockStatement(run.body) ? run.body.body : [])
      if (t.isReturnStatement(step) && step.argument) {
        solid.add("onCleanup");
        replace(step, `onCleanup(${source.slice(step.argument.start ?? 0, step.argument.end ?? 0)});`);
      }
  };
  // A server component that awaits its data draws at once and fills in when the data is there.
  const awaits = (path: NodePath<types.FunctionDeclaration>) => {
    const [step] = path.node.body.body;
    if (path.node.body.body.length !== 1 || !t.isReturnStatement(step) || !t.isJSXElement(step.argument)) return void problems.push(`line ${line(path.node)}: async component`);
    edits.push({ start: path.node.start ?? 0, end: (path.node.start ?? 0) + "async ".length, text: "" });
    const element = step.argument;
    path.traverse({
      AwaitExpression(at) {
        const call = at.node.argument;
        const text = source.slice(call.start ?? 0, call.end ?? 0);
        solid.add("createResource");
        const isCode = text.startsWith("highlight(") && t.isCallExpression(call);
        const name = isCode ? "code" : "drawn";
        insert(step.start, `const [${name}] = createResource(() => ${text});\n  `);
        if (isCode) return void replace(at.node, `code() ?? ${source.slice(call.arguments[0]?.start ?? 0, call.arguments[0]?.end ?? 0)}`);
        solid.add("Show");
        replace(at.node, "diagram()");
        insert(element.start, "<Show when={drawn()}>{(diagram) => ");
        insert(element.end, "}</Show>");
      },
    });
  };

  traverse(ast, {
    Program(path) {
      for (const d of path.node.directives) {
        if (d.value.value !== "use client") continue;
        const end = d.end ?? 0;
        edits.push({ start: d.start ?? 0, end: source[end] === "\n" ? end + 1 : end, text: "" });
      }
    },
    ImportDeclaration(path) {
      const from = path.node.source.value;
      if (PACKAGES[from]) replace(path.node.source, `"${PACKAGES[from]}"`);
      else if (from === "react") {
        for (const s of path.node.specifiers) {
          const name = s.local.name;
          if (name === "useState") solid.add("createSignal");
          else if (name === "useRef" || name === "useEffect") continue;
          else if (name === "ReactNode") solid.add("type JSX");
          else if (name === "MouseEvent") continue; // the browser's own type is what Solid hands over
          else problems.push(`line ${line(s)}: ${name} from react`);
        }
        replace(path.node, "/*solid*/");
      } else if (from.startsWith("next/")) problems.push(`line ${line(path.node)}: ${from}`);
    },
    // {rows.map((row) => <Row />)} → <For each={rows()}>{(row) => <Row />}</For>, which keeps the rows that did not change.
    JSXExpressionContainer(path) {
      const call = path.node.expression;
      if (!(path.parentPath.isJSXElement() || path.parentPath.isJSXFragment()) || !t.isCallExpression(call) || call.arguments.length !== 1) return;
      const [each] = call.arguments;
      if (!t.isMemberExpression(call.callee) || !t.isIdentifier(call.callee.property, { name: "map" }) || !t.isArrowFunctionExpression(each)) return;
      solid.add("For");
      insert(path.node.start, "<For each=");
      // From the dot, so a list in parentheses keeps them.
      edits.push({ start: source.lastIndexOf(".", call.callee.property.start ?? 0), end: each.start ?? 0, text: "}>{" });
      edits.push({ start: each.end ?? 0, end: path.node.end ?? 0, text: "}</For>" });
      const index = each.params[1];
      if (t.isIdentifier(index)) {
        const inner = path.get("expression.arguments.0") as NodePath;
        callReads(inner, index.name);
      }
    },
    ImportSpecifier(path) {
      const name = t.isIdentifier(path.node.imported) ? HOOKS[path.node.imported.name] : undefined;
      if (name) replace(path.node, name);
    },
    TSTypeReference(path) {
      if (t.isIdentifier(path.node.typeName, { name: "ReactNode" })) replace(path.node, "JSX.Element");
    },
    CallExpression(path) {
      if (t.isIdentifier(path.node.callee, { name: "useRef" })) return void ref(path);
      if (t.isIdentifier(path.node.callee, { name: "useEffect" })) return void effect(path);
      const own = t.isIdentifier(path.node.callee) ? HOOKS[path.node.callee.name] : undefined;
      if (own) {
        // A hook of the package's own: createCopy, createMode. What it reads becomes a call, as with useState.
        replace(path.node.callee, own);
        const taken = path.parentPath.isVariableDeclarator() ? path.parentPath.node.id : null;
        const read = t.isArrayPattern(taken) ? taken.elements[0] : taken;
        if (!t.isIdentifier(read)) return void problems.push(`line ${line(path.node)}: ${own} not kept in a name`);
        const kept = path.scope.getBinding(read.name);
        if (kept) reactive.add(kept);
        return callReads(path, read.name);
      }
      if (!t.isIdentifier(path.node.callee, { name: "useState" })) return;
      replace(path.node.callee, "createSignal");
      const pattern = path.parentPath.isVariableDeclarator() ? path.parentPath.node.id : null;
      if (!t.isArrayPattern(pattern) || !t.isIdentifier(pattern.elements[0])) return void problems.push(`line ${line(path.node)}: useState not taken apart`);
      const binding = path.scope.getBinding(pattern.elements[0].name);
      if (binding) reactive.add(binding);
      callReads(path, pattern.elements[0].name);
    },
    JSXAttribute(path) {
      const name = path.node.name.name;
      const element = path.parent;
      const isNative = t.isJSXOpeningElement(element) && t.isJSXIdentifier(element.name) && /^[a-z]/.test(element.name.name);
      if (name === "key") {
        // The space before it goes too.
        const start = path.node.start ?? 0;
        const from = start - (/\s*$/.exec(source.slice(0, start))?.[0].length ?? 0);
        edits.push({ start: from, end: path.node.end ?? 0, text: "" });
      } else if (isNative && typeof name === "string" && ATTRIBUTES[name]) replace(path.node.name, ATTRIBUTES[name]);
      else if (isNative && name === "onChange") replace(path.node.name, "onInput");
      else if (isNative && name === "style" && t.isJSXExpressionContainer(path.node.value) && t.isObjectExpression(path.node.value.expression)) {
        for (const p of path.node.value.expression.properties)
        {
          if (!t.isObjectProperty(p) || !t.isIdentifier(p.key)) continue;
          if (t.isNumericLiteral(p.value) && p.value.value !== 0 && !UNITLESS.has(p.key.name)) replace(p.value, `"${p.value.value}px"`);
          if (/[A-Z]/.test(p.key.name)) replace(p.key, `"${p.key.name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}"`);
        }
      }
    },
    Function(path) {
      const isComponent = t.isFunctionDeclaration(path.node) && /^[A-Z]/.test(path.node.id?.name ?? "");
      if (!isComponent) return;
      if (path.node.async) awaits(path as NodePath<types.FunctionDeclaration>);
      const first = path.node.params[0];
      if (t.isObjectPattern(first)) problems.push(`line ${line(first)}: props taken apart`);
    },
  });

  // Values worked out from state in a component's body become functions, in order, so one that reads another follows it too.
  traverse(ast, {
    VariableDeclarator(path) {
      const init = path.get("init");
      const owner = path.getFunctionParent();
      if (!owner && init.node && !init.isFunction() && t.isIdentifier(path.node.id)) {
        // An element in SolidJS is one node on the page, so an icon kept beside the component is made again for each use.
        let draws = init.isJSXElement() || init.isJSXFragment();
        init.traverse({
          Function: (p) => p.skip(),
          JSXElement: () => void (draws = true),
          Identifier: (p) => void (draws ||= p.isReferencedIdentifier() && drawn.has(p.scope.getBinding(p.node.name))),
        });
        const callee = init.isCallExpression() && t.isIdentifier(init.node.callee) ? path.scope.getBinding(init.node.callee.name)?.path : null;
        callee?.traverse({ JSXElement: () => void (draws = true) });
        if (!draws) return;
        const type = path.node.id.typeAnnotation;
        if (type) edits.push({ start: type.start ?? 0, end: type.end ?? 0, text: "" });
        insert(startOf(init.node), `()${type ? source.slice(type.start ?? 0, type.end ?? 0) : ""} => ${init.isObjectExpression() ? "(" : ""}`);
        if (init.isObjectExpression()) insert(init.node.end, ")");
        drawn.add(path.scope.getBinding(path.node.id.name));
        return callReads(path, path.node.id.name);
      }
      if (!init.node || !owner || init.isFunction() || t.isArrayPattern(path.node.id)) return;
      let reads = false;
      init.traverse({
        Function: (p) => {
          // A callback run while the value is worked out (map, filter, sort) reads state now; a handler reads it later.
          if (!p.parentPath?.isCallExpression()) p.skip();
        },
        Identifier: (p) => {
          const b = p.scope.getBinding(p.node.name);
          if (b && p.isReferencedIdentifier() && reactive.has(b)) reads = true;
        },
      });
      if (init.isIdentifier() && reactive.has(path.scope.getBinding(init.node.name))) reads = true;
      if (!reads) return;
      if (!t.isIdentifier(path.node.id)) return void problems.push(`line ${line(path.node)}: state taken apart`);
      const component = owner.isFunctionDeclaration() && /^[A-Z]/.test(owner.node.id?.name ?? "");
      if (!component) return;
      const binding = path.scope.getBinding(path.node.id.name);
      if (binding) reactive.add(binding);
      const type = path.node.id.typeAnnotation;
      if (t.isTSTypeAnnotation(type)) {
        // const facts: Fact[] = … → const facts = (): Fact[] => …
        edits.push({ start: type.start ?? 0, end: type.end ?? 0, text: "" });
        insert(startOf(init.node), `()${source.slice(type.start ?? 0, type.end ?? 0)} => `);
        if (init.isObjectExpression()) problems.push(`line ${line(path.node)}: a typed object from state`);
        callReads(path, path.node.id.name);
        const typed = path.scope.getBinding(path.node.id.name);
        if (typed) reactive.add(typed);
        return;
      }
      const wrap = init.isObjectExpression();
      insert(startOf(init.node), wrap ? "() => (" : "() => ");
      if (wrap) insert(init.node.end, ")");
      callReads(path, path.node.id.name);
    },
    IfStatement(path) {
      const owner = path.getFunctionParent();
      if (!owner?.isFunctionDeclaration() || !/^[A-Z]/.test(owner.node.id?.name ?? "")) return;
      problems.push(`line ${line(path.node)}: a branch in the component's body runs once in SolidJS`);
    },
  });

  let code = source;
  // Inserts at one place keep their order; the rest go from the end, so earlier offsets hold.
  const ordered = edits.map((e, i) => ({ ...e, i })).sort((a, b) => b.start - a.start || b.end - a.end || b.i - a.i);
  for (const e of ordered) code = code.slice(0, e.start) + e.text + code.slice(e.end);
  const imported = solid.size ? `import { ${[...solid].sort((a, b) => a.replace("type ", "").localeCompare(b.replace("type ", ""))).join(", ")} } from "solid-js";\n` : "";
  code = code.includes("/*solid*/") ? code.replace(/\/\*solid\*\/\n?/, imported) : imported + code;
  if (/\bReactNode\b/.test(code)) problems.push("ReactNode is left");
  return { code: code.trimStart(), problems };
}

const site = join(import.meta.dirname, "../site");

/** A file of site/examples or site/blocks as SolidJS, or the one in site/solid when it is written by hand. */
function solidOf(kind: "examples" | "blocks", name: string): string {
  const own = join(site, "solid", kind, `${name}.tsx`);
  if (existsSync(own)) return readFileSync(own, "utf8").trimEnd();
  const { code, problems } = toSolid(readFileSync(join(site, kind, `${name}.tsx`), "utf8"));
  if (problems.length) throw new Error(`site/${kind}/${name}.tsx cannot be written as SolidJS. Change it, or write site/solid/${kind}/${name}.tsx.\n${problems.join("\n")}`);
  return code.trimEnd();
}

/** Writes every example and block as SolidJS to site/.solid, which the docs read. Returns how many. */
export function writeSolid(): number {
  const out = join(site, ".solid");
  rmSync(out, { recursive: true, force: true });
  let count = 0;
  for (const kind of ["examples", "blocks"] as const)
    for (const file of readdirSync(join(site, kind), { recursive: true, encoding: "utf8" })) {
      if (!file.endsWith(".tsx")) continue;
      const to = join(out, kind, file);
      mkdirSync(dirname(to), { recursive: true });
      writeFileSync(to, `${solidOf(kind, file.replace(/\.tsx$/, ""))}\n`);
      count++;
    }
  return count;
}
