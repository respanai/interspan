import { skill } from "@/craft/skill";

export const dynamic = "force-static";

export function GET() {
  return new Response(skill, { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
