import { CodeBlock } from "interspan/pages";
import { highlight } from "interspan/highlight";

const CODE = `curl https://api.respan.ai/api/chat/completions \\
  -H "Authorization: Bearer $RESPAN_API_KEY" \\
  -d '{"model": "gpt-5.5", "messages": [{"role": "user", "content": "Hi"}]}'`;

export default async function CodeTheme() {
  return <CodeBlock code={await highlight(CODE, "bash", { light: "github-light", dark: "github-dark" })} />;
}
