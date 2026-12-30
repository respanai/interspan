// Fails when an example or a block does not hold as SolidJS: each is written the way the docs show it, then checked by
// TypeScript against @interspan/solid's own source.
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { writeSolid } from "./solid-example.ts";

const root = resolve(import.meta.dirname, "..");
const out = join(root, "site/.solid");
const count = writeSolid();
// Solid Router is the reader's own; its link takes what an <a> does.
writeFileSync(join(out, "router.d.ts"), `declare module "@solidjs/router" {\n  export const A: import("solid-js").Component<import("solid-js").JSX.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }>;\n}\n`);
writeFileSync(
  join(out, "tsconfig.json"),
  JSON.stringify({
    extends: "../../packages/solid/tsconfig.json",
    compilerOptions: { noUncheckedIndexedAccess: false, paths: { "@interspan/solid": ["../../packages/solid/src/index.ts"], "@interspan/solid/*": ["../../packages/solid/src/*"] } },
    include: ["**/*.tsx", "*.d.ts"],
  }),
);
const { status } = spawnSync(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "-p", out], { stdio: "inherit" });
if (status) process.exit(1);
console.log(`check-solid-examples: ${count} examples and blocks hold as SolidJS`);
