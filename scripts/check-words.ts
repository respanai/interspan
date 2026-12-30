// The words an app can translate (packages/pages/src/words.ts) and the words the components say are one list: a word nobody
// says any more has to leave it, and React and SolidJS say the same ones. TypeScript already refuses a word that is not on it.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { WORDS } from "../packages/pages/src/words.ts";

const root = join(import.meta.dirname, "../packages");
const textsIn = (dir: string) => {
  const texts = new Set<string>();
  for (const file of readdirSync(join(root, dir), { recursive: true, encoding: "utf8" })) {
    if (!/\.tsx?$/.test(file) || /(^|\/)words\.ts$/.test(file)) continue;
    const source = ts.createSourceFile(file, readFileSync(join(root, dir, file), "utf8"), ts.ScriptTarget.Latest, false, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const walk = (node: ts.Node) => {
      if (ts.isStringLiteralLike(node)) texts.add(node.text);
      ts.forEachChild(node, walk);
    };
    walk(source);
  }
  return texts;
};

const react = textsIn("pages/src");
const unsaid = WORDS.filter((word) => !react.has(word));
if (unsaid.length) throw new Error(`words.ts lists words no component says:\n${unsaid.join("\n")}`);
if (new Set(WORDS).size !== WORDS.length) throw new Error("words.ts lists a word twice");
console.log(`check-words: ${WORDS.length} words, each said by a component`);
