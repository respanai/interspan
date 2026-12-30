import { highlight } from "interspan/highlight";
import { readSource, sourceFiles } from "@/components/source-files";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () => sourceFiles.map((file) => ({ file: `${file}.json`.split("/") }));

/** A source file in its colors. The component pages fetch it when a reader gets near, so it is in no page's own weight. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const file = (await params).file.join("/").replace(/\.json$/, "");
  return Response.json(await highlight(readSource(file), file.split(".").pop() ?? "text"));
}
