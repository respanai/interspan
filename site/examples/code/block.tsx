import { CodeBlock } from "interspan/pages";

const CODE = `function greet(name: string) {
  return \`Hello, \${name}\`;
}`;

export default function CodeBlockExample() {
  return <CodeBlock code={CODE} />;
}
