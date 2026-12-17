import { CodeBlock } from "interspan/pages";
import { highlight } from "interspan/highlight";

const CODE = `import { Respan } from "respan";

// Every call is traced, retried and cached.
const respan = new Respan({ apiKey: process.env.RESPAN_API_KEY });

export async function answer(question: string) {
  const reply = await respan.chat.completions.create({
    model: "gpt-5.5",
    messages: [{ role: "user", content: question }],
    max_tokens: 512,
  });
  return reply.choices[0]?.message.content ?? "";
}`;

export default async function CodeHighlight() {
  return <CodeBlock title="answer.ts" code={await highlight(CODE, "ts")} />;
}
