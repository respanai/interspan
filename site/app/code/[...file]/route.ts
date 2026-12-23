import { highlight } from "interspan/highlight";
import { BLOCKS } from "@/blocks";
import { examples } from "@/examples";
import { colorsOf, FRAMEWORKS, type Framework, type SourceKind } from "@/components/code-path";
import { sourceOf } from "@/components/sources";

export const dynamic = "force-static";
export const dynamicParams = false;

const FILES = [...Object.keys(examples).map((name) => ["examples", name] as const), ...BLOCKS.map((b) => ["blocks", b.slug] as const)];

export function generateStaticParams() {
  const paths = [...FILES.flatMap(([kind, name]) => FRAMEWORKS.map((f) => colorsOf(kind, name, f)))];
  return paths.map((path) => ({ file: path.replace("/code/", "").split("/") }));
}

/** One file's code with its colors, for SourceCode. */
export async function GET(_: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const [kind, ...rest] = (await params).file;
  const [, name = "", framework] = /^(.+)\.(react|solid)\.json$/.exec(rest.join("/")) ?? [];
  return Response.json(await highlight(sourceOf(kind as SourceKind, name, framework as Framework), "tsx"));
}
