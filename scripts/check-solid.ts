// Fails when @interspan/solid and @interspan/react drift apart: every name one entry exports, the other exports too.
// A React hook is a Solid primitive under Solid's own name (useMode is createMode); nothing else may differ.
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const RENAMED: Record<string, string> = { useCopy: "createCopy", useMode: "createMode", useMono: "createMono", useModeChoice: "createModeChoice", useTheme: "createTheme" };

// A framework-free entry is one file for both: its Solid source only re-exports the React package's.
const sourceOf = (file: string) => {
  const text = readFileSync(file, "utf8");
  const shared = /^export \* from "\.\.\/\.\.\/pages\/src\/([\w-]+\.ts)";$/m.exec(text)?.[1];
  return shared ? readFileSync(join(root, "packages/pages/src", shared), "utf8") : text;
};
const exported = (file: string) =>
  new Set(
    [...sourceOf(file).matchAll(/export\s+(?:type\s+)?\{([^}]+)\}/g)].flatMap((m) =>
      (m[1] ?? "").split(",").map((name) => name.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop() ?? "").filter(Boolean),
    ),
  );

const problems: string[] = [];
for (const entry of ["index.ts", "charts.ts", "highlight.ts", "diagram.ts"]) {
  const react = exported(join(root, "packages/pages/src", entry));
  const solid = exported(join(root, "packages/solid/src", entry));
  for (const name of react) if (!solid.has(RENAMED[name] ?? name)) problems.push(`@interspan/solid ${entry} has no ${RENAMED[name] ?? name}`);
  const expected = new Set([...react].map((name) => RENAMED[name] ?? name));
  for (const name of solid) if (!expected.has(name)) problems.push(`@interspan/solid ${entry} exports ${name}, which @interspan/react does not`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("check-solid: @interspan/solid exports what @interspan/react does");
