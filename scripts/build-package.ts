// Builds the packages a project installs, so it needs no setup: @interspan/react (packages/react), @interspan/solid
// (packages/solid), and interspan (packages/pages), which carries `npx interspan add` and the React source it copies.
// packages/pages/dist:
//   dist/*.js, *.d.ts  the components, compiled, "use client" kept, so no transpile step in the project
//   dist/style.css     fonts, tokens and every component in one file, with no @import left to resolve
//   dist/fonts/        Inter and Respan Mono, the only files style.css points at
//   dist/docs/          interspan/docs: a docs site's shell, pages, MDX parts and API reference, and its style.css
//   dist/blocks/       the docs' blocks, one file each, copied by `npx interspan add <block>`, and in solid/ the same as SolidJS
// packages/react/dist: the same components, stylesheet and fonts, without the blocks.
// packages/solid/dist: the SolidJS components (scripts/build-solid.ts), with the same stylesheet and fonts.
// All three carry packages/pages' version: they are released together.
// The source stays in src/ for `npx interspan add`, which copies it.
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, resolve } from "node:path";
import { buildSolid } from "./build-solid.ts";
import { writeSolid } from "./solid-example.ts";

const root = resolve(import.meta.dirname, "..");
const pkg = join(root, "packages/pages");
const src = join(pkg, "src");
const dist = join(pkg, "dist");
const require = createRequire(join(root, "package.json"));

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "fonts"), { recursive: true });

// 1. Components. Relative imports get their .js, so every bundler and Node resolve them as written.
execFileSync(join(root, "node_modules/.bin/tsc"), ["-p", join(pkg, "tsconfig.build.json")], { stdio: "inherit" });
for (const file of readdirSync(dist, { recursive: true }) as string[]) {
  if (!/\.(js|d\.ts)$/.test(file)) continue;
  const path = join(dist, file);
  const text = readFileSync(path, "utf8").replace(/(from\s+|import\s*\(\s*)"(\.\.?\/[^"]+?)"/g, (_, lead, spec) =>
    spec.endsWith(".js") ? `${lead}"${spec}"` : `${lead}"${spec}.js"`,
  );
  writeFileSync(path, text);
}

// 2. One stylesheet. Follows src/style.css and inlines every @import; font files are copied beside it.
const fonts = new Set<string>();
function inline(file: string): string {
  const css = readFileSync(file, "utf8");
  return css
    .replace(/@import\s+"([^"]+)";/g, (_, spec: string) => {
      const target = spec.startsWith(".") ? join(dirname(file), spec) : require.resolve(spec);
      return inline(target);
    })
    .replace(/url\((["']?)([^)"']+\.woff2)\1\)/g, (_, _q, ref: string) => {
      const from = ref.startsWith("/fonts/") ? join(root, "site/public", ref) : join(dirname(file), ref);
      const name = basename(from);
      if (!fonts.has(name)) {
        copyFileSync(from, join(dist, "fonts", name));
        fonts.add(name);
      }
      return `url("./fonts/${name}")`;
    });
}
const header = `/* Interspan ${JSON.parse(readFileSync(join(pkg, "package.json"), "utf8")).version}. Fonts, tokens and every component. */\n`;
writeFileSync(join(dist, "style.css"), header + inline(join(src, "style.css")));
// The docs layout has its own stylesheet: it sets the header and the frame for a docs site, so it is not in style.css.
writeFileSync(join(dist, "docs/style.css"), inline(join(src, "styles/docs.css")));
writeFileSync(join(dist, "roboto-mono.css"), inline(join(src, "fonts-roboto-mono.css")));
// What TypeScript reads for every stylesheet: 7 checks that an import has types, and a stylesheet exports nothing.
writeFileSync(join(dist, "style.css.d.ts"), "export {};\n");
// The registry stands outside src. Compiled, since Node won't strip types from a file in node_modules.
execFileSync(join(root, "node_modules/.bin/tsc"), [join(pkg, "registry.ts"), "--declaration", "--outDir", dist, "--target", "es2022", "--module", "esnext", "--moduleResolution", "bundler", "--ignoreConfig"], { stdio: "inherit" });
// Every typeface travels with its license: the fonts are under the SIL Open Font License, not MIT.
copyFileSync(join(root, "site/public/fonts/respan-mono/OFL.txt"), join(dist, "fonts", "OFL-respan-mono.txt"));
copyFileSync(join(root, "node_modules/@fontsource-variable/inter/LICENSE"), join(dist, "fonts", "OFL-inter.txt"));
copyFileSync(join(root, "node_modules/@fontsource-variable/roboto-mono/LICENSE"), join(dist, "fonts", "OFL-roboto-mono.txt"));

// 4. Blocks: whole screens from the docs, for `npx interspan add <block>`. Each is one file that imports from this package.
mkdirSync(join(dist, "blocks"));
const blocks = readdirSync(join(root, "site/blocks")).filter((f) => f.endsWith(".tsx"));
for (const file of blocks) copyFileSync(join(root, "site/blocks", file), join(dist, "blocks", file));
// Made here, as a release packs a fresh checkout, where nothing has written them yet.
writeSolid();
cpSync(join(root, "site/.solid/blocks"), join(dist, "blocks/solid"), { recursive: true });

const size = (f: string) => readFileSync(join(dist, f)).length;
console.log(`package: ${readdirSync(dist).filter((f) => f.endsWith(".js")).length} modules, style.css ${(size("style.css") / 1024).toFixed(0)} KB, ${fonts.size} font files`);

// 5. One package per framework, on the same stylesheet and fonts, at the same version.
const shared = ["style.css", "style.css.d.ts", "roboto-mono.css", "fonts"];
const version = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8")).version as string;
const stamp = (dir: string) => {
  const file = join(dir, "package.json");
  const manifest = JSON.parse(readFileSync(file, "utf8")) as { version: string };
  if (manifest.version !== version) writeFileSync(file, JSON.stringify({ ...manifest, version }, null, 2) + "\n");
};
const react = join(root, "packages/react");
rmSync(join(react, "dist"), { recursive: true, force: true });
cpSync(dist, join(react, "dist"), { recursive: true, filter: (from) => !from.startsWith(join(dist, "blocks")) });
stamp(react);
buildSolid();
const solid = join(root, "packages/solid");
for (const part of shared) cpSync(join(dist, part), join(solid, "dist", part), { recursive: true });
stamp(solid);
