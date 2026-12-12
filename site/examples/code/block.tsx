import { CodeBlock } from "@respan/paper";

const CODE = `function greet(name: string) {
  return \`Hello, \${name}\`;
}`;

export default function CodeBlockExample() {
  return <CodeBlock code={CODE} />;
}
