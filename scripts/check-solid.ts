// Fails when the SolidJS and React entries drift apart: same names, same paths under interspan/solid/
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

const exported = (file: string) =>
  new Set(
    [...readFileSync(file, "utf8").matchAll(/export\s+(?:type\s+)?\{([^}]+)\}/g)].flatMap((m) =>
      (m[1] ?? "").split(",").map((name) => name.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop() ?? "").filter(Boolean),
    ),
  );

const problems: string[] = [];
for (const entry of ["index.ts", "charts.ts"]) {
  const react = exported(join(root, "packages/pages/src", entry));
  const solid = exported(join(root, "packages/solid/src", entry));
  for (const name of react) if (!solid.has(name)) problems.push(`interspan/solid ${entry} is missing ${name}`);
  for (const name of solid) if (!react.has(name)) problems.push(`interspan/solid ${entry} exports ${name}, which React does not`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("check-solid: SolidJS exports match React");
