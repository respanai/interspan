import { DiffBlock } from "interspan/pages";

const DIFF = `@@ -4,6 +4,7 @@
 export function Results({ query, items }) {
-  if (!items.length) return <p>No results</p>;
+  if (!items.length)
+    return <EmptyState title={query} />;
   return <List items={items} />;
 }`;

export default function DiffBlockBasic() {
  return <DiffBlock title="src/results.tsx" diff={DIFF} />;
}
