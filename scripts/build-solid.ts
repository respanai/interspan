// Builds packages/solid/dist, what `npm i @interspan/solid` gives a project, from packages/solid/src.
//   dist/*.js           compiled for the browser, for a bundler that does not compile Solid itself
//   dist/*.jsx          the same with JSX kept, under the "solid" export condition: vite-plugin-solid and SolidStart compile
//                       it with the app, for the server and for hydration
//   dist/*.d.ts         the types
// The stylesheet and fonts are the React build's own (packages/pages/dist), copied in by build-package.ts.
// A framework-free file (tokens, number formats) is one file for every framework: its Solid source only re-exports the
// React package's, and the build copies the real file in its place.
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const require = createRequire(join(root, "package.json"));
const babel = require("@babel/core");
const out = join(root, "packages/solid/dist");

export function buildSolid() {
  rmSync(out, { recursive: true, force: true });
  // Inside the repository, so the sources find solid-js where the workspace installed it.
  const work = join(root, "packages/solid/.build");
  rmSync(work, { recursive: true, force: true });
  mkdirSync(work);
  try {
    const src = join(work, "src");
    cpSync(join(root, "packages/solid/src"), src, { recursive: true });
    for (const file of readdirSync(src)) {
      const shared = /^export \* from "\.\.\/\.\.\/pages\/src\/([\w-]+\.ts)";$/m.exec(readFileSync(join(src, file), "utf8"))?.[1];
      if (shared) copyFileSync(join(root, "packages/pages/src", shared), join(src, file));
    }

    // Types, from the same sources.
    writeFileSync(
      join(work, "tsconfig.json"),
      JSON.stringify({
        extends: join(root, "packages/solid/tsconfig.json"),
        compilerOptions: { noEmit: false, emitDeclarationOnly: true, declaration: true, outDir: out, rootDir: src, allowImportingTsExtensions: false },
        include: [src],
      }),
    );
    execFileSync(join(root, "node_modules/.bin/tsc"), ["-p", join(work, "tsconfig.json")], { stdio: "inherit" });

    // Every relative import names its file, so Node and every bundler resolve it as written.
    const withExtension = (code: string, ext: string) =>
      code.replace(/(from\s+|import\s*\(\s*)"(\.\/[^"]+?)"/g, (_, lead, spec: string) => `${lead}"${spec.replace(/\.(tsx?|jsx?)$/, "")}${ext}"`);

    for (const file of readdirSync(src)) {
      if (!/\.tsx?$/.test(file)) continue;
      const path = join(src, file);
      const base = file.replace(/\.tsx?$/, "");
      const isJsx = file.endsWith(".tsx");
      const typescript = [require.resolve("@babel/preset-typescript"), { isTSX: isJsx, allExtensions: true, onlyRemoveTypeImports: false }];
      const compiled = babel.transformFileSync(path, {
        babelrc: false,
        configFile: false,
        presets: [[require.resolve("babel-preset-solid"), { generate: "dom" }], typescript],
      }).code as string;
      writeFileSync(join(out, `${base}.js`), withExtension(compiled, ".js"));
      // The "solid" condition: types stripped, JSX kept. A file with no JSX is plain JS under the same name with .jsx,
      // so every import inside the condition stays in it.
      const kept = babel.transformFileSync(path, { babelrc: false, configFile: false, presets: [typescript] })
        .code as string;
      writeFileSync(join(out, `${base}.jsx`), withExtension(kept, ".jsx"));
    }
    // Declarations name their siblings with .js, so TypeScript under any resolution finds them.
    for (const file of readdirSync(out)) {
      if (!file.endsWith(".d.ts")) continue;
      writeFileSync(join(out, file), withExtension(readFileSync(join(out, file), "utf8"), ".js"));
    }
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
  console.log(`solid: ${readdirSync(out).filter((f) => f.endsWith(".js")).length} modules`);
}

if (import.meta.filename === process.argv[1]) buildSolid();
