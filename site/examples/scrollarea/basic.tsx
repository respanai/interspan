import { ScrollArea, Text } from "interspan/pages";

const RUNS = Array.from({ length: 24 }, (_, i) => `Run ${String(i + 1).padStart(2, "0")}`);

export default function ScrollAreaBasic() {
  return (
    <div className="example-scroll-box">
      <ScrollArea axis="y" label="Runs">
        {RUNS.map((run) => (
          <Text key={run} size="body">
            {run}
          </Text>
        ))}
      </ScrollArea>
    </div>
  );
}
