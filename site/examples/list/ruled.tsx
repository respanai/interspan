import { List } from "interspan/react";

export default function ListRuled() {
  return (
    <List
      variant="ruled"
      columns={2}
      items={["Long-horizon perception", "Edge inference", "Tool use", "Memory that keeps its place", "Evaluation", "Safety"]}
    />
  );
}
