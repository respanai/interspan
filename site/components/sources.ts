import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Framework, SourceKind } from "./code-path";

/** An example's or a block's file, as React (the file itself) or as SolidJS (written from it by scripts/solid-example.ts). */
export const sourceOf = (kind: SourceKind, name: string, framework: Framework) =>
  readFileSync(join(process.cwd(), framework === "solid" ? ".solid" : "", kind, `${name}.tsx`), "utf8").trimEnd();
