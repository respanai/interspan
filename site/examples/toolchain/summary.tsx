import { ToolChain } from "interspan/pages";

export default function ToolChainSummary() {
  return (
    <ToolChain
      summary="Read 3 files"
      items={[
        { id: "a", title: "search.ts", status: "done" },
        { id: "b", title: "filters.ts", status: "done" },
        { id: "c", title: "results.tsx", status: "done" },
      ]}
    />
  );
}
