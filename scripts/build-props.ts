// Writes site/props.json: each component's props as TypeScript sees them, with the comment written over each. The docs' props
// tables read it, so a table never leaves a prop out and always knows which are required.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

const root = join(import.meta.dirname, "..");
const pages = join(root, "packages/pages");
const config = ts.parseJsonConfigFileContent(ts.readConfigFile(join(pages, "tsconfig.json"), ts.sys.readFile).config, ts.sys, pages);
const entries = ["index.ts", "charts.ts", "docs/index.ts"].map((file) => join(pages, "src", file));
const program = ts.createProgram(entries, config.options);
const checker = program.getTypeChecker();

type Prop = { required: boolean; doc: string; type: string };
const components: Record<string, Record<string, Prop>> = {};

/** The values a prop takes when they are few and named: "small, large". */
function valuesOf(type: ts.Type): string {
  const parts = (type.isUnion() ? type.types : [type]).filter((t) => !(t.flags & ts.TypeFlags.Undefined));
  if (parts.length && parts.every((t) => t.isStringLiteral() || t.isNumberLiteral())) return parts.map((t) => String((t as ts.LiteralType).value)).join(", ");
  if (parts.length && parts.every((t) => t.flags & ts.TypeFlags.BooleanLiteral)) return "boolean";
  return "";
}

for (const entry of entries) {
  const file = program.getSourceFile(entry);
  const module = file && checker.getSymbolAtLocation(file);
  if (!module) throw new Error(`${entry} exports nothing`);
  for (const exported of checker.getExportsOfModule(module)) {
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const at = symbol.valueDeclaration;
    if (!at || !/^[A-Z]/.test(exported.name)) continue;
    const taken = checker.getTypeOfSymbolAtLocation(symbol, at).getCallSignatures()[0]?.getParameters()[0];
    if (!taken) continue;
    const type = checker.getTypeOfSymbolAtLocation(taken, at);
    const kinds = type.isUnion() ? type.types : [type];
    const props: Record<string, Prop> = {};
    for (const kind of kinds)
      for (const prop of kind.getProperties()) {
        const from = prop.declarations?.[0];
        // What comes from the browser's own attributes is named in words on the page, not listed.
        if (!from || from.getSourceFile().fileName.includes("node_modules")) continue;
        const doc = ts.displayPartsToString(prop.getDocumentationComment(checker)).replace(/\s+/g, " ").trim();
        const own = checker.getTypeOfSymbolAtLocation(prop, from);
        // `size?: never` in one kind says only that the kind does not take it.
        const isLeftOut = checker.typeToString(own) === "undefined";
        const known = props[prop.name];
        const required = !(prop.flags & ts.SymbolFlags.Optional);
        if (isLeftOut && known) {
          known.required = false;
          continue;
        }
        props[prop.name] = { required: required && !isLeftOut && (known?.required ?? true), doc: known?.doc || doc, type: known?.type || valuesOf(own) };
      }
    // Required with one kind only is not required: the page's row says with which.
    for (const [name, prop] of Object.entries(props)) if (!kinds.every((kind) => kind.getProperty(name))) prop.required = false;
    // interspan/docs has a Beside of its own.
    components[entry.endsWith("docs/index.ts") ? `docs/${exported.name}` : exported.name] = props;
  }
}
// One line per value, so that pull requests on different components merge without a conflict.
writeFileSync(join(root, "site/props.json"), `${JSON.stringify(components, null, 1)}\n`);
console.log(`props: ${Object.keys(components).length} components written to site/props.json`);
