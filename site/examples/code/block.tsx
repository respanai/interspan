import { CodeBlock } from "interspan/react";

const CODE = `function greet(name: string) {
  return \`Hello, \${name}\`;
}`;

export default function CodeBlockExample() {
  return <CodeBlock code={CODE} />;
}
