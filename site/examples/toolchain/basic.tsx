import { Code, ToolChain } from "interspan/pages";

export default function ToolChainBasic() {
  return (
    <ToolChain
      items={[
        { id: "read", title: "Read the export log", status: "done", detail: "export.log", content: "No space left on device" },
        { id: "clear", title: "Cleared old files", status: "done", detail: "4.2 GB", content: <Code>rm exports/2026-11-*</Code> },
        { id: "run", title: "Running the export again", status: "running" },
      ]}
    />
  );
}
