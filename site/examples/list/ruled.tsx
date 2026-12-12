import { List } from "interspan/pages";

export default function ListRuled() {
  return (
    <List
      variant="ruled"
      columns={2}
      items={["Long-horizon perception", "Edge inference", "Tool use", "Memory that keeps its place", "Evaluation", "Safety"]}
    />
  );
}
